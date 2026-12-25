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
        <a class="card-media" href="#product-${p.code}" data-open="${p.code}" aria-label="View ${esc(p.name)}">
          ${p.img ? `<img src="${p.img}" alt="" loading="lazy" width="600" height="600">` : `<div class="no-photo"><i class="ph ph-camera" aria-hidden="true"></i><span>Photo on WhatsApp</span></div>`}
          <span class="card-cat${isNew ? ' new' : ''}">${isNew ? 'New arrival' : esc(catLabel[p.cat])}</span>
          <span class="card-zoom" aria-hidden="true"><i class="ph ph-magnifying-glass-plus"></i></span>
        </a>
        <div class="card-body">
          <span class="code">${isNew ? esc(catLabel[p.cat]) : p.code}</span>
          <h3><a href="#product-${p.code}" data-open="${p.code}">${esc(p.name)}</a></h3>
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
    $$(`[data-code="${code}"] [data-control]`).forEach((cell) => { cell.innerHTML = control(byCode[code]); });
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

  const drawer = $('#cart'), scrim = $('#scrim'), pd = $('#pd');
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    drawer.classList.add('open'); scrim.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#cart-close').focus();
  }
  function closeCart() {
    drawer.classList.remove('open'); scrim.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = pd.classList.contains('open') ? 'hidden' : '';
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

  /* ---------- Product detail screen ---------- */
  const stage = $('#pd-stage'), pdImg = $('#pd-img'), pdInfo = $('#pd-info');
  const MAX_ZOOM = 4;
  const view = { s: 1, x: 0, y: 0 };
  let pdCode = null, pdFocus = null;
  const hashCode = () => { const m = /^#product-(.+)$/.exec(location.hash); return m && byCode[decodeURIComponent(m[1])] ? decodeURIComponent(m[1]) : null; };

  function applyView(animate) {
    const r = stage.getBoundingClientRect();
    const mx = (r.width * (view.s - 1)) / 2, my = (r.height * (view.s - 1)) / 2;
    view.x = Math.max(-mx, Math.min(mx, view.x));
    view.y = Math.max(-my, Math.min(my, view.y));
    pdImg.style.transition = animate && !reduced ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    pdImg.style.transform = `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`;
    stage.classList.toggle('zoomed', view.s > 1.01);
    $('#pd-level').textContent = Math.round(view.s * 100) + '%';
    $('#pd-out').disabled = view.s <= 1.01;
    $('#pd-reset').disabled = view.s <= 1.01;
    $('#pd-in').disabled = view.s >= MAX_ZOOM - 0.01;
  }
  /* Zoom so the point under the pointer stays where it is. px and py are measured from the stage centre. */
  function zoomAt(px, py, next, animate) {
    next = Math.max(1, Math.min(MAX_ZOOM, next));
    const ux = (px - view.x) / view.s, uy = (py - view.y) / view.s;
    view.s = next;
    view.x = next === 1 ? 0 : px - ux * next;
    view.y = next === 1 ? 0 : py - uy * next;
    applyView(animate);
  }
  const fromCentre = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  function resetView(animate) { view.s = 1; view.x = 0; view.y = 0; applyView(animate); }

  stage.addEventListener('wheel', (e) => {
    if (stage.classList.contains('empty')) return;
    e.preventDefault();
    const [px, py] = fromCentre(e);
    zoomAt(px, py, view.s * Math.exp(-e.deltaY * 0.0022), false);
  }, { passive: false });

  const touches = new Map();
  let lastTap = 0, lastTapAt = [0, 0], moved = 0, pinchGap = 0, pinchMid = [0, 0];
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pd-tools') || stage.classList.contains('empty')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, fromCentre(e));
    moved = 0;
    if (touches.size === 2) { const [a, b] = [...touches.values()]; pinchGap = gap(a, b); pinchMid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!touches.has(e.pointerId)) return;
    const prev = touches.get(e.pointerId), now = fromCentre(e);
    touches.set(e.pointerId, now);
    if (touches.size === 1) {
      moved += Math.abs(now[0] - prev[0]) + Math.abs(now[1] - prev[1]);
      if (view.s > 1) { view.x += now[0] - prev[0]; view.y += now[1] - prev[1]; applyView(false); }
    } else if (touches.size === 2) {
      const [a, b] = [...touches.values()];
      const g = gap(a, b), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      moved += 10;
      if (pinchGap > 0) {
        view.x += mid[0] - pinchMid[0]; view.y += mid[1] - pinchMid[1];
        zoomAt(mid[0], mid[1], view.s * (g / pinchGap), false);
      }
      pinchGap = g; pinchMid = mid;
    }
  });
  function lift(e) {
    if (!touches.has(e.pointerId)) return;
    const at = touches.get(e.pointerId);
    touches.delete(e.pointerId);
    pinchGap = 0;
    if (e.type !== 'pointerup' || touches.size || moved > 8) return;
    const now = performance.now();
    if (now - lastTap < 320 && gap(at, lastTapAt) < 30) { zoomAt(at[0], at[1], view.s > 1.01 ? 1 : 2.5, true); lastTap = 0; }
    else { lastTap = now; lastTapAt = at; }
  }
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);
  $('#pd-in').addEventListener('click', () => zoomAt(0, 0, view.s * 1.5, true));
  $('#pd-out').addEventListener('click', () => zoomAt(0, 0, view.s / 1.5, true));
  $('#pd-reset').addEventListener('click', () => resetView(true));
  addEventListener('resize', () => { if (pd.classList.contains('open')) applyView(false); });

  function askUrl(p) {
    const text = ['Assalam o alaikum, I want to ask about this product from the website:', '', `${p.code} ${p.name}`, 'Price: ' + rs(p.price), '', 'Is it available?'].join('\n');
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
  }
  function renderProduct(p) {
    const more = PRODUCTS.filter((o) => o.cat === p.cat && o.code !== p.code);
    const at = PRODUCTS.indexOf(p);
    const near = [...more].sort((a, b) => Math.abs(PRODUCTS.indexOf(a) - at) - Math.abs(PRODUCTS.indexOf(b) - at)).slice(0, 4);
    pdInfo.innerHTML = `
      <div class="pd-head">
        <span class="pd-cat">${esc(catLabel[p.cat])}</span>
        <span class="code">${p.code}</span>
      </div>
      <h2 id="pd-name">${esc(p.name)}</h2>
      ${p.note ? `<p class="pd-note">${esc(p.note)}</p>` : ''}
      <p class="pd-price">${rs(p.price)}</p>
      <div class="pd-buy" data-code="${p.code}">
        <span class="pd-control" data-control>${control(p)}</span>
        <a class="btn btn-wa" href="${askUrl(p)}" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i>Ask on WhatsApp</a>
      </div>
      <div class="pd-links">
        <button data-pd-cart><i class="ph ph-shopping-bag" aria-hidden="true"></i>View cart</button>
        <button data-pd-share><i class="ph ph-share-network" aria-hidden="true"></i>Share this product</button>
      </div>
      <ul class="pd-facts">
        <li><i class="ph ph-tag" aria-hidden="true"></i><span>The price is in rupees. Delivery charges are confirmed in chat.</span></li>
        <li><i class="ph ph-chats-circle" aria-hidden="true"></i><span>You order on WhatsApp and pay only after we confirm the order with you.</span></li>
        <li><i class="ph ph-barcode" aria-hidden="true"></i><span>Code ${p.code} goes into your order, so we know exactly which piece you want.</span></li>
      </ul>
      ${near.length ? `<div class="pd-more"><h3>More in ${esc(catLabel[p.cat])}</h3><ul>${near.map((o) => `
        <li><a href="#product-${o.code}" data-open="${o.code}">
          ${o.img ? `<img src="${o.img}" alt="" loading="lazy" width="200" height="200">` : `<span class="pd-more-nophoto"><i class="ph ph-camera" aria-hidden="true"></i></span>`}
          <span class="pd-more-name">${esc(o.name)}</span><span class="pd-more-price">${rs(o.price)}</span></a></li>`).join('')}</ul></div>` : ''}`;
  }

  function showProduct(code) {
    const p = byCode[code];
    if (!p) return;
    const wasOpen = pd.classList.contains('open');
    if (!wasOpen) pdFocus = document.activeElement;
    pdCode = code;
    renderProduct(p);
    stage.classList.toggle('empty', !p.img);
    pdImg.classList.remove('loaded');
    if (p.img) {
      pdImg.onload = pdImg.onerror = () => pdImg.classList.add('loaded');
      pdImg.src = p.img; pdImg.alt = p.name;
      if (pdImg.complete) pdImg.classList.add('loaded');
    } else { pdImg.removeAttribute('src'); pdImg.alt = ''; }
    $('#pd-hint').textContent = !p.img ? 'Ask for the photo on WhatsApp' : matchMedia('(hover: none)').matches ? 'Pinch or double tap to zoom' : 'Scroll or double click to zoom, drag to move';
    resetView(false);
    pd.classList.add('open'); pd.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    pdInfo.scrollTop = 0; $('.pd-panel').scrollTop = 0;
    if (!wasOpen) $('#pd-close').focus();
  }
  function hideProduct() {
    if (!pd.classList.contains('open')) return;
    pd.classList.remove('open'); pd.setAttribute('aria-hidden', 'true');
    pdCode = null; touches.clear();
    document.body.style.overflow = drawer.classList.contains('open') ? 'hidden' : '';
    if (pdFocus && document.contains(pdFocus)) pdFocus.focus({ preventScroll: true });
  }
  function openProduct(code) {
    if (!byCode[code]) return;
    const url = '#product-' + encodeURIComponent(code);
    if (pd.classList.contains('open')) history.replaceState({ pd: true }, '', url);
    else history.pushState({ pd: true }, '', url);
    showProduct(code);
  }
  function closeProduct() {
    if (history.state && history.state.pd) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); hideProduct(); }
  }
  addEventListener('popstate', () => { const c = hashCode(); if (c) showProduct(c); else hideProduct(); });

  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); openProduct(open.dataset.open); return; }
    if (!pd.classList.contains('open')) return;
    if (e.target.closest('[data-pd-close]')) closeProduct();
    else if (e.target.closest('[data-pd-cart]')) openCart();
    else if (e.target.closest('[data-pd-share]')) shareProduct();
  });
  async function shareProduct() {
    const p = byCode[pdCode];
    if (!p) return;
    const url = location.origin + location.pathname + '#product-' + encodeURIComponent(p.code);
    try {
      if (navigator.share) await navigator.share({ title: p.name, text: `${p.name}, ${rs(p.price)}`, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch (err) { if (err && err.name !== 'AbortError') toast('Could not share the link'); }
  }
  pd.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') zoomAt(0, 0, view.s * 1.5, true);
    else if (e.key === '-') zoomAt(0, 0, view.s / 1.5, true);
    else if (e.key === '0') resetView(true);
    if (e.key !== 'Tab') return;
    const f = $$('a[href], button', pd).filter((el) => !el.disabled && el.offsetParent !== null && !el.classList.contains('pd-back'));
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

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
    if (drawer.classList.contains('open')) closeCart();
    else if (pd.classList.contains('open')) closeProduct();
    else setMenu(false);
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
  if (hashCode()) { history.replaceState({ pd: false }, '', location.href); showProduct(hashCode()); }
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
