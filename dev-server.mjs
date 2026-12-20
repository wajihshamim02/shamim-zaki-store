/*
  Local server for working on the site: serves the files and runs /api/products
  the same way Vercel does. Products are saved in the .local-store folder.
  Run:  ADMIN_PASSWORD=your-test-password node dev-server.mjs
*/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

process.env.LOCAL_STORE = '1';
const { default: products } = await import('./api/products.js');
const root = process.cwd();
const port = Number(process.env.PORT || 4174);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/products') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString();
    try { req.body = raw ? JSON.parse(raw) : {}; } catch (e) { req.body = {}; }
    req.query = Object.fromEntries(url.searchParams);
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (obj) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
    return products(req, res);
  }
  let file = decodeURIComponent(url.pathname);
  if (file === '/') file = '/index.html';
  if (file === '/admin') file = '/admin.html';
  const full = file.startsWith('/local-img/')
    ? path.join(root, '.local-store', 'img', path.basename(file))
    : path.join(root, path.normalize(file));
  if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.statusCode = 404; res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(fs.readFileSync(path.join(root, '404.html')));
  }
  res.setHeader('Content-Type', types[path.extname(full)] || 'application/octet-stream');
  fs.createReadStream(full).pipe(res);
}).listen(port, () => console.log('Shop:  http://localhost:' + port + '\nAdmin: http://localhost:' + port + '/admin.html'));
