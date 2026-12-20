/*
  /api/products
  GET  : the catalog, for the shop and the admin panel.
  POST : changes from the admin panel. Needs the admin password in the x-admin-key header.
         body.action is one of: login, create, update, delete
*/
import crypto from 'node:crypto';
import { mode, readCatalog, writeCatalog, saveImage, removeImage } from './_store.js';

const CATS = ['G', 'L', 'S', 'D', 'E', 'A'];
const MAX_IMAGE = 3 * 1024 * 1024;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function allowed(req) {
  const want = process.env.ADMIN_PASSWORD || '';
  const got = String(req.headers['x-admin-key'] || '');
  if (!want || !got) return false;
  const a = crypto.createHash('sha256').update(want).digest();
  const b = crypto.createHash('sha256').update(got).digest();
  return crypto.timingSafeEqual(a, b);
}

function clean(body) {
  const name = String(body.name || '').replace(/\s+/g, ' ').trim();
  const note = String(body.note || '').replace(/\s+/g, ' ').trim();
  const price = Number(body.price);
  const cat = String(body.cat || '');
  if (name.length < 2 || name.length > 120) return { error: 'The name must be 2 to 120 characters.' };
  if (!Number.isInteger(price) || price < 1 || price > 10000000) return { error: 'The price must be a whole number of rupees.' };
  if (!CATS.includes(cat)) return { error: 'Pick a shelf for the product.' };
  if (note.length > 120) return { error: 'The note must be 120 characters or less.' };
  return { name, note, price, cat };
}

function readImage(dataUrl) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) return { error: 'The photo must be a JPG, PNG or WebP image.' };
  const buffer = Buffer.from(m[2], 'base64');
  if (buffer.length > MAX_IMAGE) return { error: 'The photo is too large.' };
  return { buffer, type: m[1] };
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const data = await readCatalog();
      res.setHeader('Cache-Control', req.query && req.query.fresh ? 'no-store' : 'public, s-maxage=5');
      return res.status(200).json({ products: data.products, canSave: mode() !== 'none' });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    res.setHeader('Cache-Control', 'no-store');
    if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: 'The admin password is not set on the server yet.' });
    if (!allowed(req)) { await sleep(600); return res.status(401).json({ error: 'Wrong password.' }); }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const action = body.action;
    if (action === 'login') return res.status(200).json({ ok: true, canSave: mode() !== 'none' });
    if (mode() === 'none') return res.status(503).json({ error: 'Storage is not connected, so changes cannot be saved yet.' });

    const data = await readCatalog();
    const at = data.products.findIndex((p) => p.code === body.code);

    if (action === 'delete') {
      if (at < 0) return res.status(404).json({ error: 'That product is not in the catalog.' });
      const [gone] = data.products.splice(at, 1);
      await writeCatalog(data);
      await removeImage(gone.img);
      return res.status(200).json({ ok: true, products: data.products });
    }

    if (action === 'create' || action === 'update') {
      const f = clean(body);
      if (f.error) return res.status(400).json({ error: f.error });
      if (action === 'update' && at < 0) return res.status(404).json({ error: 'That product is not in the catalog.' });

      let image = null;
      if (body.image) { image = readImage(body.image); if (image.error) return res.status(400).json({ error: image.error }); }

      if (action === 'create') {
        const code = 'SZ-' + String(data.nextCode).padStart(3, '0');
        data.nextCode += 1;
        const img = image ? await saveImage(code, image.buffer, image.type) : '';
        data.products.push({ code, ...f, img });
      } else {
        const p = data.products[at];
        const old = p.img;
        Object.assign(p, f);
        if (image) p.img = await saveImage(p.code, image.buffer, image.type);
        else if (body.removeImage) p.img = '';
        if (p.img !== old) await removeImage(old);
      }
      await writeCatalog(data);
      return res.status(200).json({ ok: true, products: data.products });
    }

    return res.status(400).json({ error: 'Unknown action.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Something went wrong on the server. Nothing was changed.' });
  }
}
