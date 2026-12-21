/*
  Shamim Zaki catalog.
  The products are kept on the server and changed from the admin panel (/admin.html).
  This file holds the collections, then loads the products and starts the shop.
  The 3D hero (js/hero3d.js) and the animations (js/motion.js) load on their own as modules.

  Categories: G gents watches, L ladies watches, S smart watches,
              D sports and digital, E earbuds and audio, A accessories
  PHOTOS: stock photos used for the shelf tiles (images/products/<file>.jpg).
*/
const PHOTOS = {
  g1: 'gents-1', g2: 'gents-2', g3: 'gents-3', g4: 'gents-4', g5: 'gents-5', g6: 'gents-6', g7: 'gents-7', g8: 'gents-8',
  l1: 'ladies-1', l2: 'ladies-2', l3: 'ladies-3', l4: 'ladies-4', l5: 'ladies-5', l6: 'ladies-6', l7: 'ladies-7', l8: 'ladies-8',
  s1: 'smart-1', s2: 'smart-2', s3: 'smart-3', s4: 'smart-4', s5: 'smart-5',
  d1: 'digital-1', d2: 'digital-2', d3: 'digital-3', d4: 'digital-4',
  e1: 'earbuds-1', e2: 'earbuds-2', e3: 'earbuds-3', e4: 'earbuds-4', e5: 'earbuds-5', e6: 'earbuds-6',
  n1: 'neckband-1', c1: 'cable-1', c2: 'cable-2', c3: 'cable-3',
  ch: 'charger-1', usb: 'usb-1', mouse: 'mouse-1', trim: 'trimmer-1', light: 'lighter-1',
  bag: 'bag-1', belt: 'belt-1', fab: 'fabric-1',
};

const CATEGORIES = [
  { id: 'G', label: 'Gents watches', photo: 'g5' },
  { id: 'L', label: 'Ladies watches', photo: 'l1' },
  { id: 'S', label: 'Smart watches', photo: 's1' },
  { id: 'D', label: 'Sports and digital', photo: 'd2' },
  { id: 'E', label: 'Earbuds and audio', photo: 'e4' },
  { id: 'A', label: 'Accessories', photo: 'c1' },
];

let PRODUCTS = [];
const ASSET_VERSION = (document.currentScript && document.currentScript.src.split('?')[1]) || '';

(async function loadCatalog() {
  const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.json(); };
  let data;
  try { data = await get('/api/products'); }
  catch (e) { try { data = await get('data/products.json'); } catch (e2) { data = { products: [] }; } }
  PRODUCTS = data.products || [];
  const v = ASSET_VERSION;
  for (const file of ['js/app.js']) {
    await new Promise((done) => {
      const s = document.createElement('script');
      s.src = file + (v ? '?' + v : ''); s.onload = done; s.onerror = done;
      document.body.appendChild(s);
    });
  }
})();
