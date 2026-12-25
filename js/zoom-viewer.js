/*
  Photo viewer for the admin panel.
  Any image marked data-zoom opens full screen. Zoom with the mouse wheel, a pinch,
  a double tap or the buttons, and drag to move around.
*/
(function () {
  const MAX = 4;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('dialog');
  box.className = 'zv';
  box.setAttribute('aria-label', 'Product photo');
  box.innerHTML = `
    <div class="zv-stage"><img alt="" draggable="false"></div>
    <button class="zv-close" data-zv="close" aria-label="Close photo"><i class="ph-bold ph-x" aria-hidden="true"></i></button>
    <div class="zv-tools">
      <button data-zv="out" aria-label="Zoom out"><i class="ph-bold ph-minus" aria-hidden="true"></i></button>
      <output>100%</output>
      <button data-zv="in" aria-label="Zoom in"><i class="ph-bold ph-plus" aria-hidden="true"></i></button>
      <button data-zv="reset" aria-label="Reset zoom"><i class="ph-bold ph-arrows-in" aria-hidden="true"></i></button>
    </div>`;
  document.body.appendChild(box);
  const stage = box.querySelector('.zv-stage'), img = box.querySelector('img'), level = box.querySelector('output');
  const btn = (name) => box.querySelector(`[data-zv="${name}"]`);
  const view = { s: 1, x: 0, y: 0 };

  function apply(animate) {
    const r = stage.getBoundingClientRect();
    const mx = (r.width * (view.s - 1)) / 2, my = (r.height * (view.s - 1)) / 2;
    view.x = Math.max(-mx, Math.min(mx, view.x));
    view.y = Math.max(-my, Math.min(my, view.y));
    img.style.transition = animate && !reduced ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    img.style.transform = `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`;
    stage.classList.toggle('zoomed', view.s > 1.01);
    level.textContent = Math.round(view.s * 100) + '%';
    btn('out').disabled = btn('reset').disabled = view.s <= 1.01;
    btn('in').disabled = view.s >= MAX - 0.01;
  }
  /* Zoom so the point under the pointer stays where it is. px and py are measured from the stage centre. */
  function zoomAt(px, py, next, animate) {
    next = Math.max(1, Math.min(MAX, next));
    const ux = (px - view.x) / view.s, uy = (py - view.y) / view.s;
    view.s = next;
    view.x = next === 1 ? 0 : px - ux * next;
    view.y = next === 1 ? 0 : py - uy * next;
    apply(animate);
  }
  const fromCentre = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const [px, py] = fromCentre(e);
    zoomAt(px, py, view.s * Math.exp(-e.deltaY * 0.0022), false);
  }, { passive: false });

  const touches = new Map();
  let lastTap = 0, lastTapAt = [0, 0], moved = 0, pinchGap = 0, pinchMid = [0, 0];
  stage.addEventListener('pointerdown', (e) => {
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
      if (view.s > 1) { view.x += now[0] - prev[0]; view.y += now[1] - prev[1]; apply(false); }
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

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-zv]');
    if (!b) return;
    if (b.dataset.zv === 'close') box.close();
    else if (b.dataset.zv === 'in') zoomAt(0, 0, view.s * 1.5, true);
    else if (b.dataset.zv === 'out') zoomAt(0, 0, view.s / 1.5, true);
    else { view.s = 1; apply(true); }
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') zoomAt(0, 0, view.s * 1.5, true);
    else if (e.key === '-') zoomAt(0, 0, view.s / 1.5, true);
    else if (e.key === '0') { view.s = 1; apply(true); }
  });
  box.addEventListener('close', () => { touches.clear(); img.removeAttribute('src'); });
  addEventListener('resize', () => { if (box.open) apply(false); });

  function open(src, alt) {
    if (!src) return;
    img.src = src; img.alt = alt || 'Product photo';
    view.s = 1; view.x = 0; view.y = 0;
    if (!box.open) box.showModal();
    apply(false);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('img[data-zoom]');
    if (t) open(t.currentSrc || t.src, t.dataset.zoom);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('img[data-zoom]')) { e.preventDefault(); open(e.target.currentSrc || e.target.src, e.target.dataset.zoom); }
  });
})();
