/* Hero: one illustrated watch, pinned while you scroll.
   It shows the visitor's time and turns into each kind of watch on the shelf. */
(function () {
  const pin = document.getElementById('pin');
  const hero = document.getElementById('top');
  const wrap = document.getElementById('watch-wrap');
  const nav = document.getElementById('nav');
  const tag = document.getElementById('tag');
  const dots = [...document.querySelectorAll('#dots li')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const VARIANTS = ['G', 'L', 'D', 'S'];
  const rs = (n) => 'Rs ' + n.toLocaleString('en-PK');

  // Live time, on every watch face
  const all = (sel) => [...document.querySelectorAll(sel)];
  const hH = all('.h-hand'), mH = all('.m-hand'), sH = all('.s-hand');
  const clocks = all('[data-clock]'), days = all('[data-day]'), dows = all('[data-dow]'), dates = all('[data-date]');
  const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  function tick() {
    const d = new Date();
    const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    sH.forEach((e) => { e.style.transform = `rotate(${s * 6}deg)`; });
    mH.forEach((e) => { e.style.transform = `rotate(${m * 6}deg)`; });
    hH.forEach((e) => { e.style.transform = `rotate(${h * 30}deg)`; });
    const text = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    clocks.forEach((c) => { c.textContent = text; });
    days.forEach((e) => { e.textContent = DAYS[d.getDay()] + ' ' + d.getDate(); });
    dows.forEach((e) => { e.textContent = DAYS[d.getDay()]; });
    dates.forEach((e) => { e.textContent = d.getDate(); });
  }
  tick(); setInterval(tick, 1000);

  // Variant tag
  let current = -1;
  function setVariant(i) {
    if (i === current) return;
    current = i;
    wrap.dataset.variant = i;
    const cat = CATEGORIES.find((c) => c.id === VARIANTS[i]);
    const list = PRODUCTS.filter((p) => p.cat === cat.id);
    document.getElementById('tag-step').textContent = '0' + (i + 1) + ' / 04';
    document.getElementById('tag-name').textContent = cat.label;
    document.getElementById('tag-meta').textContent = list.length ? list.length + ' items from ' + rs(Math.min(...list.map((p) => p.price))) : 'Coming soon';
    dots.forEach((d, n) => d.classList.toggle('on', n === i));
    tag.classList.remove('swap'); void tag.offsetWidth; tag.classList.add('swap');
  }
  document.getElementById('tag-btn').addEventListener('click', () => {
    const chip = document.querySelector(`#chips [data-cat="${VARIANTS[current]}"]`);
    if (chip) chip.click();
    document.getElementById('shop').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  // Scroll: first the headline lifts away and the watch rises, then it changes kind.
  const RISE = 0.22;
  let ticking = false;
  function update() {
    ticking = false;
    nav.classList.toggle('scrolled', scrollY > 24);
    if (reduced) return;
    const total = hero.offsetHeight - innerHeight;
    const t = Math.max(0, Math.min(1, scrollY / total));
    const p = Math.min(1, t / RISE);
    pin.style.setProperty('--p', p.toFixed(4));
    pin.classList.toggle('live', p > 0.8);
    setVariant(t < RISE ? 0 : Math.min(3, Math.floor(((t - RISE) / (1 - RISE)) * 4)));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  setVariant(0);
  if (reduced) { pin.style.setProperty('--p', 1); pin.classList.add('live'); }
  update();
})();
