/*
  Where the catalog lives.
  - On Vercel: in a Blob store (BLOB_READ_WRITE_TOKEN is set by Vercel when a store is connected).
  - On your own computer: in the .local-store folder (LOCAL_STORE=1, set by dev-server.mjs).
  - With neither: the starting catalog is shown and nothing can be saved.
*/
import fs from 'node:fs';
import path from 'node:path';
import seed from './_seed.js';

const PREFIX = 'catalog/products-';
const KEEP = 5; // older copies of the catalog kept as a safety net
const localDir = path.join(process.cwd(), '.local-store');

export function mode() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob';
  if (process.env.LOCAL_STORE) return 'local';
  return 'none';
}

async function blob() { return import('@vercel/blob'); }

async function latestBlobs() {
  const { list } = await blob();
  const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
  return blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1));
}

export async function readCatalog() {
  const m = mode();
  if (m === 'blob') {
    const all = await latestBlobs();
    if (!all.length) return structuredClone(seed);
    const r = await fetch(all[0].url, { cache: 'no-store' });
    if (!r.ok) throw new Error('Could not read the catalog');
    return r.json();
  }
  if (m === 'local') {
    const f = path.join(localDir, 'products.json');
    if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  }
  return structuredClone(seed);
}

export async function writeCatalog(data) {
  const m = mode();
  const body = JSON.stringify(data);
  if (m === 'blob') {
    const { put, del } = await blob();
    const name = PREFIX + String(Date.now()).padStart(15, '0') + '.json';
    await put(name, body, { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
    const all = await latestBlobs();
    const old = all.slice(KEEP).map((b) => b.url);
    if (old.length) await del(old);
    return;
  }
  if (m === 'local') {
    fs.mkdirSync(localDir, { recursive: true });
    fs.writeFileSync(path.join(localDir, 'products.json'), body);
    return;
  }
  throw new Error('Storage is not connected');
}

export async function saveImage(code, buffer, type) {
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const name = `products/${code}-${Date.now()}.${ext}`;
  const m = mode();
  if (m === 'blob') {
    const { put } = await blob();
    const r = await put(name, buffer, { access: 'public', addRandomSuffix: false, contentType: type });
    return r.url;
  }
  if (m === 'local') {
    const dir = path.join(localDir, 'img');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.basename(name);
    fs.writeFileSync(path.join(dir, file), buffer);
    return '/local-img/' + file;
  }
  throw new Error('Storage is not connected');
}

// Removes a photo that was uploaded from the admin panel. Photos that ship with the site are left alone.
export async function removeImage(url) {
  if (!url) return;
  try {
    if (mode() === 'blob' && url.includes('.blob.vercel-storage.com/')) {
      const { del } = await blob();
      await del(url);
    } else if (mode() === 'local' && url.startsWith('/local-img/')) {
      fs.rmSync(path.join(localDir, 'img', path.basename(url)), { force: true });
    }
  } catch (e) { /* a leftover photo is harmless */ }
}
