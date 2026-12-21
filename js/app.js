/* Store logic: catalog grid, filters, cart and the WhatsApp order message. */
(function () {
  const WHATSAPP = '923002504286';
  const PAGE = 24;
  const KEY = 'sz-cart-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rs = (n) => 'Rs ' + n.toLocaleString('en-PK');
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byCode = Object.fromEntries(PRODUCTS.map((p) => [p.code, p]));
  const catLabel = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = { cat: 'all', q: '', sort: 'catalog', shown: PAGE, cart: load() };

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      return Object.fromEntries(Object.entries(raw).filter(([k, v]) => byCode[k] && v > 0));
    } catch (e) { return {}; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state.cart)); } catch (e) { /* private mode */ } }

  /* ---------- Hero facts and category tiles ---------- */
  const minOf = (list) => (list.length ? Math.min(...list.map((p) => p.price)) : 0);
  $$('[data-count]').forEach((el) => { el.textContent = PRODUCTS.length; });
  $$('[data-min]').forEach((el) => { el.textContent = rs(minOf(PRODUCTS)); });

  $('#cats').innerHTML = CATEGORIES.map((c) => {
    const list = PRODUCTS.filter((p) => p.cat === c.id);
    return `<li><button class="cat" data-cat="${c.id}">
      <img src="images/products/${PHOTOS[c.photo]}.jpg" alt="" loading="lazy" width="800" height="800">
      <span class="cat-meta"><strong>${esc(c.label)}</strong>
      <span>${list.length ? list.length + ' items from ' + rs(minOf(list)) : 'Coming soon'}</span></span>
      <span class="cat-go" aria-hidden="true"><i class="ph ph-arrow-right"></i></span></button></li>`;
  }).join('');
  $('#cats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    setCat(b.dataset.cat);
    $('#shop').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- Filters ---------- */
  $('#chips').innerHTML = [{ id: 'all', label: 'All' }, ...CATEGORIES]
    .map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.label)}</button>`).join('');
  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) setCat(b.dataset.cat); });
  function setCat(id) {
    state.cat = id; state.shown = PAGE;
    $$('#chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === id)));
    renderGrid();
  }
  $('#search').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); state.shown = PAGE; renderGrid(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; state.shown = PAGE; renderGrid(); });
  $('#more').addEventListener('click', () => { state.shown += PAGE; renderGrid(); });

  function filtered() {
    let list = PRODUCTS.filter((p) => (state.cat === 'all' || p.cat === state.cat) &&
      (!state.q || (p.name + ' ' + p.code + ' ' + catLabel[p.cat]).toLowerCase().includes(state.q)));
    if (state.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }

  function control(p) {
    const q = state.cart[p.code] || 0;
    if (!q) return `<button class="btn add" data-add="${p.code}" aria-label="Add ${esc(p.name)} to cart"><i class="ph ph-plus" aria-hidden="true"></i><span>Add</span></button>`;
    return `<span class="stepper" role="group" aria-label="Quantity of ${esc(p.name)}">
      <button data-dec="${p.code}" aria-label="Remove one"><i class="ph ph-minus" aria-hidden="true"></i></button>
      <output>${q}</output>
      <button data-inc="${p.code}" aria-label="Add one"><i class="ph ph-plus" aria-hidden="true"></i></button></span>`;
  }

  function cardHTML(p, isNew) {
    return `
      <li class="card" data-code="${p.code}">
        <div class="card-media">
          ${p.img ? `<img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="600" height="600">` : `<div class="no-photo"><i class="ph ph-camera" aria-hidden="true"></i><span>Photo on WhatsApp</span></div>`}
          <span class="card-cat${isNew ? ' new' : ''}">${isNew ? 'New arrival' : esc(catLabel[p.cat])}</span>
        </div>
        <div class="card-body">
          <span class="code">${isNew ? esc(catLabel[p.cat]) : p.code}</span>
          <h3>${esc(p.name)}</h3>
          ${p.note ? `<span class="note">${esc(p.note)}</span>` : ''}
          <div class="card-foot"><span class="price">${rs(p.price)}</span><span class="card-control" data-control>${control(p)}</span></div>
        </div>
      </li>`;
  }
  function watchImages(root) {
    $$('img', root).forEach((im) => {
      const done = () => im.classList.add('loaded');
      if (im.complete) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); }
    });
  }

  /* New arrivals: the three newest products that have their own photo. */
  function renderArrivals() {
    const num = (p) => parseInt(p.code.replace(/\D/g, ''), 10) || 0;
    const newest = [...PRODUCTS].sort((a, b) => num(b) - num(a));
    const own = newest.filter((p) => /SZ-\d+\.(jpe?g|png|webp)/i.test(p.img || ''));
    const pick = (own.length >= 3 ? own : newest).slice(0, 3);
    const box = $('#arrivals-grid');
    box.innerHTML = pick.map((p) => cardHTML(p, true)).join('');
    watchImages(box);
  }

  function renderGrid() {
    const list = filtered();
    const grid = $('#grid');
    const empty = $('#empty');
    $('#result-line').textContent = list.length === 1 ? '1 product' : list.length + ' products';
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    grid.innerHTML = list.slice(0, state.shown).map((p) => cardHTML(p)).join('');
    watchImages(grid);
    $('#more').hidden = list.length <= state.shown;
    document.dispatchEvent(new CustomEvent('sz:grid'));
  }
  $('#clear').addEventListener('click', () => { $('#search').value = ''; state.q = ''; setCat('all'); });

  /* ---------- Cart ---------- */
  function change(code, delta) {
    const q = Math.max(0, Math.min(99, (state.cart[code] || 0) + delta));
    if (q) state.cart[code] = q; else delete state.cart[code];
    save();
    $$(`.card[data-code="${code}"] [data-control]`).forEach((cell) => { cell.innerHTML = control(byCode[code]); });
    renderCart();
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-inc],[data-dec],[data-remove]');
    if (!t) return;
    if (t.dataset.add) { change(t.dataset.add, 1); toast(byCode[t.dataset.add].name + ' added to cart'); }
    else if (t.dataset.inc) change(t.dataset.inc, 1);
    else if (t.dataset.dec) change(t.dataset.dec, -1);
    else if (t.dataset.remove) change(t.dataset.remove, -99);
  });

  function cartLines() { return Object.entries(state.cart).map(([code, qty]) => ({ p: byCode[code], qty })); }
  function orderUrl() {
    const lines = cartLines();
    const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    const text = ['Assalam o alaikum, I want to order from the website:', '',
      ...lines.map((l, i) => `${i + 1}. ${l.p.code} ${l.p.name} x ${l.qty} = ${rs(l.p.price * l.qty)}`),
      '', 'Total: ' + rs(total), '', 'Please confirm availability, delivery and payment.'].join('\n');
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
  }
  function renderCart() {
    const lines = cartLines();
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    $$('[data-cart-count]').forEach((el) => { el.textContent = count; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
    $('#cart-lines').innerHTML = lines.length ? lines.map(({ p, qty }) => `
      <li class="line" style="--tint:var(--t-${p.cat})">${p.img ? `<img src="${p.img}" alt="" width="60" height="60">` : `<span class="line-nophoto"><i class="ph ph-camera" aria-hidden="true"></i></span>`}
        <div class="line-info"><span class="line-name">${esc(p.name)}</span>
          <span class="line-code">${p.code} · ${rs(p.price)} each</span>
          <div class="line-row"><span class="stepper" role="group" aria-label="Quantity of ${esc(p.name)}">
            <button data-dec="${p.code}" aria-label="Remove one"><i class="ph ph-minus" aria-hidden="true"></i></button>
            <output>${qty}</output>
            <button data-inc="${p.code}" aria-label="Add one"><i class="ph ph-plus" aria-hidden="true"></i></button></span>
            <span class="line-price">${rs(p.price * qty)}</span></div>
          <button class="remove" data-remove="${p.code}">Remove</button>
        </div></li>`).join('') : `
      <li class="cart-empty"><i class="ph ph-shopping-bag-open" aria-hidden="true"></i>
        <strong>Your cart is empty</strong>
        <p>Add a watch or a pair of earbuds and it will show up here, ready to send on WhatsApp.</p></li>`;
    $('#cart-total').textContent = rs(total);
    const send = $('#send-order');
    send.setAttribute('aria-disabled', String(!lines.length));
    send.href = lines.length ? orderUrl() : '#shop';
    send.tabIndex = lines.length ? 0 : -1;
  }

  const drawer = $('#cart'), scrim = $('#scrim');
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    drawer.classList.add('open'); scrim.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#cart-close').focus();
  }
  function closeCart() {
    drawer.classList.remove('open'); scrim.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', openCart));
  $('#cart-close').addEventListener('click', closeCart);
  $('#keep-shopping').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  drawer.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = $$('a[href], button', drawer).filter((el) => el.tabIndex !== -1 && el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- Navigation ---------- */
  const toggle = $('#menu-toggle'), menu = $('#mobile-menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer.classList.contains('open')) closeCart(); else setMenu(false);
  });

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      $$('.nav-links a').forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));

  $('#year').textContent = new Date().getFullYear();
  renderArrivals();
  renderGrid();
  renderCart();
  window.__szReady = true;
  document.dispatchEvent(new CustomEvent('sz:ready'));
})();

// Footer shelf links open that shelf in the shop
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-foot-cat]');
  if (!a) return;
  const chip = document.querySelector('#chips [data-cat="' + a.dataset.footCat + '"]');
  if (chip) chip.click();
});
