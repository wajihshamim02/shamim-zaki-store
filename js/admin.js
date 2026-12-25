/* Admin panel: sign in, then add, change and delete products. */
(function () {
  const API = '/api/products';
  const KEY = 'sz-admin-key';
  const CATS = [
    { id: 'G', label: 'Gents watches' }, { id: 'L', label: 'Ladies watches' }, { id: 'S', label: 'Smart watches' },
    { id: 'D', label: 'Sports and digital' }, { id: 'E', label: 'Earbuds and audio' }, { id: 'A', label: 'Accessories' },
  ];
  const catLabel = Object.fromEntries(CATS.map((c) => [c.id, c.label]));
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rs = (n) => 'Rs ' + Number(n).toLocaleString('en-PK');

  const state = { key: sessionStorage.getItem(KEY) || '', products: [], q: '', cat: 'all', editing: null, image: null, removeImage: false, deleting: null };

  async function post(body, key = state.key) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: JSON.stringify(body) });
    let data = {};
    try { data = await r.json(); } catch (e) { /* not JSON */ }
    if (!r.ok) { const err = new Error(data.error || 'Could not reach the server. Check your internet and try again.'); err.status = r.status; throw err; }
    return data;
  }
  function showError(el, msg) { el.textContent = msg; el.hidden = !msg; }
  function busy(btn, on, label) { btn.disabled = on; if (label) btn.textContent = label; }
  let toastTimer;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }

  /* ---------- Sign in ---------- */
  async function enter(key) {
    const info = await post({ action: 'login' }, key);
    state.key = key; sessionStorage.setItem(KEY, key);
    const r = await fetch(API + '?fresh=' + Date.now());
    state.products = (await r.json()).products || [];
    $('#gate').hidden = true; $('#panel').hidden = false;
    const warn = $('#warn');
    warn.hidden = info.canSave;
    if (!info.canSave) warn.textContent = 'Storage is not connected yet, so you can look at the products but changes cannot be saved.';
    render();
  }
  $('#login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#login-btn');
    showError($('#login-error'), '');
    busy(btn, true, 'Signing in…');
    try { await enter($('#password').value); $('#password').value = ''; }
    catch (err) { showError($('#login-error'), err.message); }
    busy(btn, false, 'Sign in');
  });
  function signOut() {
    sessionStorage.removeItem(KEY); state.key = '';
    $('#panel').hidden = true; $('#gate').hidden = false; $('#password').focus();
  }
  $('#logout').addEventListener('click', signOut);

  /* ---------- List ---------- */
  $('#cat-chips').innerHTML = [{ id: 'all', label: 'All' }, ...CATS]
    .map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.label)}</button>`).join('');
  $('#cat-chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.dataset.cat;
    document.querySelectorAll('#cat-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === state.cat)));
    render();
  });
  $('#q').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });

  function render() {
    $('#count').textContent = state.products.length;
    const list = state.products.filter((p) => (state.cat === 'all' || p.cat === state.cat) &&
      (!state.q || (p.name + ' ' + p.code).toLowerCase().includes(state.q)));
    $('#none').hidden = list.length > 0;
    // Newest first, so a product you just added is at the top.
    $('#list').innerHTML = [...list].reverse().map((p) => `
      <li class="a-item" style="--tint:var(--t-${p.cat})">
        ${p.img ? `<img class="a-thumb" src="${esc(p.img)}" alt="Photo of ${esc(p.name)}. Open to zoom." data-zoom="${esc(p.name)}" tabindex="0" role="button" loading="lazy" width="64" height="64">` : `<span class="a-thumb"><i class="ph-bold ph-camera" aria-hidden="true"></i></span>`}
        <div class="a-info"><span class="a-name">${esc(p.name)}</span>
          <span class="a-meta"><b>${p.code}</b> · ${esc(catLabel[p.cat] || '')}${p.note ? ' · ' + esc(p.note) : ''}</span></div>
        <div class="a-actions"><span class="a-price">${rs(p.price)}</span>
          <button class="a-icon" data-edit="${p.code}" aria-label="Edit ${esc(p.name)}"><i class="ph-bold ph-pencil-simple" aria-hidden="true"></i></button>
          <button class="a-icon del" data-del="${p.code}" aria-label="Delete ${esc(p.name)}"><i class="ph-bold ph-trash" aria-hidden="true"></i></button></div>
      </li>`).join('');
  }
  $('#list').addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]'); const del = e.target.closest('[data-del]');
    if (ed) openEditor(state.products.find((p) => p.code === ed.dataset.edit));
    if (del) openConfirm(state.products.find((p) => p.code === del.dataset.del));
  });

  /* ---------- Add or edit ---------- */
  const editor = $('#editor');
  $('#f-cat').innerHTML = '<option value="">Choose a shelf</option>' + CATS.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  function showPhoto(src) {
    $('#photo-box').innerHTML = src ? `<img src="${esc(src)}" alt="Product photo. Open to zoom." data-zoom="Product photo" tabindex="0" role="button">` : '<i class="ph-bold ph-camera" aria-hidden="true"></i><span>No photo yet</span>';
    $('#photo-label').textContent = src ? 'Change photo' : 'Choose photo';
    $('#photo-remove').hidden = !src;
  }
  function openEditor(p) {
    state.editing = p || null; state.image = null; state.removeImage = false;
    $('#editor-title').textContent = p ? 'Edit ' + p.code : 'New product';
    $('#save').textContent = p ? 'Save changes' : 'Add product';
    $('#f-name').value = p ? p.name : '';
    $('#f-price').value = p ? p.price : '';
    $('#f-cat').value = p ? p.cat : (state.cat !== 'all' ? state.cat : '');
    $('#f-note').value = p ? p.note || '' : '';
    $('#photo').value = '';
    showPhoto(p ? p.img : '');
    showError($('#form-error'), '');
    editor.showModal();
    $('#f-name').focus();
  }
  $('#add').addEventListener('click', () => openEditor(null));
  editor.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) editor.close(); });

  // Cut the chosen photo to a centred square and shrink it, so uploads stay small.
  function squarePhoto(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const size = Math.min(800, side);
        const c = document.createElement('canvas'); c.width = size; c.height = size;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be opened as a photo.')); };
      img.src = url;
    });
  }
  $('#photo').addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { state.image = await squarePhoto(file); state.removeImage = false; showPhoto(state.image); showError($('#form-error'), ''); }
    catch (err) { showError($('#form-error'), err.message); }
  });
  $('#photo-remove').addEventListener('click', () => { state.image = null; state.removeImage = true; $('#photo').value = ''; showPhoto(''); });

  $('#form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#f-name').value.trim(), price = Number($('#f-price').value), cat = $('#f-cat').value;
    if (name.length < 2) return showError($('#form-error'), 'Write the product name.');
    if (!Number.isInteger(price) || price < 1) return showError($('#form-error'), 'Write the price as a whole number of rupees, such as 1250.');
    if (!cat) return showError($('#form-error'), 'Pick a shelf for the product.');
    const p = state.editing, btn = $('#save');
    const body = { action: p ? 'update' : 'create', code: p ? p.code : undefined, name, price, cat, note: $('#f-note').value.trim() };
    if (state.image) body.image = state.image; else if (state.removeImage) body.removeImage = true;
    showError($('#form-error'), '');
    busy(btn, true, 'Saving…');
    try {
      const data = await post(body);
      state.products = data.products; render(); editor.close();
      toast(p ? p.code + ' updated' : 'Product added to the shop');
    } catch (err) {
      if (err.status === 401) { editor.close(); signOut(); showError($('#login-error'), 'Please sign in again.'); }
      else showError($('#form-error'), err.message);
    }
    busy(btn, false, p ? 'Save changes' : 'Add product');
  });

  /* ---------- Delete ---------- */
  const confirmBox = $('#confirm');
  function openConfirm(p) {
    state.deleting = p;
    $('#confirm-text').innerHTML = `<strong>${esc(p.code)} ${esc(p.name)}</strong> (${rs(p.price)}) will be removed from the shop. This cannot be undone.`;
    showError($('#confirm-error'), '');
    confirmBox.showModal();
    $('#confirm-no').focus();
  }
  $('#confirm-no').addEventListener('click', () => confirmBox.close());
  $('#confirm-yes').addEventListener('click', async () => {
    const p = state.deleting, btn = $('#confirm-yes');
    busy(btn, true, 'Deleting…');
    try {
      const data = await post({ action: 'delete', code: p.code });
      state.products = data.products; render(); confirmBox.close();
      toast(p.code + ' deleted');
    } catch (err) {
      if (err.status === 401) { confirmBox.close(); signOut(); showError($('#login-error'), 'Please sign in again.'); }
      else showError($('#confirm-error'), err.message);
    }
    busy(btn, false, 'Delete product');
  });

  // Already signed in during this browser session.
  if (state.key) enter(state.key).catch(() => signOut());
})();
