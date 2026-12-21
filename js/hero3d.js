/* Hero: a wristwatch built in Three.js. It shows the visitor's own time,
   follows the pointer, can be dragged round, and turns as the hero scrolls away. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('watch3d');
const label = document.getElementById('clock-label');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function tickLabel() {
  const d = new Date();
  if (label) label.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
tickLabel();
setInterval(tickLabel, 1000);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-webgl');
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
  key.position.set(-3, 4, 6);
  const rim = new THREE.DirectionalLight(0xd9b97e, 1.6);
  rim.position.set(5, -2, -3);
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

  /* ---------- Materials ---------- */
  const steel = new THREE.MeshStandardMaterial({ color: 0xdcdde0, metalness: 1, roughness: 0.2 });
  const brushed = new THREE.MeshStandardMaterial({ color: 0xb4b6bb, metalness: 1, roughness: 0.38 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd2aa62, metalness: 1, roughness: 0.26 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x15120f, metalness: 0, roughness: 0.82 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, metalness: 0.2, roughness: 0.4 });

  /* ---------- Dial face, painted on a canvas ---------- */
  function dialTexture() {
    const S = 1024, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(S * 0.42, S * 0.36, 20, S / 2, S / 2, S * 0.56);
    bg.addColorStop(0, '#2b2d34'); bg.addColorStop(0.6, '#131417'); bg.addColorStop(1, '#060607');
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.translate(S / 2, S / 2);
    // sunburst
    for (let i = 0; i < 240; i++) {
      g.rotate((Math.PI * 2) / 240);
      g.strokeStyle = `rgba(255,255,255,${i % 2 ? 0.035 : 0.012})`;
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 30); g.lineTo(0, S * 0.5); g.stroke();
    }
    // minute track
    for (let i = 0; i < 60; i++) {
      g.save(); g.rotate((i * Math.PI) / 30);
      g.fillStyle = i % 5 ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.9)';
      g.fillRect(-(i % 5 ? 1.5 : 3), -S * 0.475, i % 5 ? 3 : 6, i % 5 ? 16 : 26);
      g.restore();
    }
    g.textAlign = 'center';
    g.fillStyle = '#efe9da';
    g.font = '500 44px Newsreader, Georgia, serif';
    g.fillText('SHAMIM ZAKI', 0, -150);
    g.fillStyle = 'rgba(239,233,218,.62)';
    g.font = '500 20px "Hanken Grotesk", Arial, sans-serif';
    g.fillText('Q U A R T Z', 0, -112);
    g.fillText('W A T E R   R E S I S T', 0, 196);
    // date window at 3 o'clock
    g.fillStyle = '#d2aa62'; g.fillRect(232, -44, 112, 88);
    g.fillStyle = '#f5f2e9'; g.fillRect(238, -38, 100, 76);
    g.fillStyle = '#15171c';
    g.font = '600 56px "Hanken Grotesk", Arial, sans-serif';
    g.fillText(String(new Date().getDate()), 288, 21);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  /* ---------- The watch ---------- */
  const watch = new THREE.Group();
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); watch.add(m); return m; };
  const R = 1.2;

  const body = mesh(new THREE.CylinderGeometry(R, R * 0.97, 0.36, 128), brushed);
  body.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(R - 0.07, 0.085, 32, 160), steel, 0, 0, 0.2);             // polished bezel
  mesh(new THREE.TorusGeometry(R - 0.17, 0.022, 16, 160), gold, 0, 0, 0.2);             // thin gold ring
  const back = mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.8, 0.08, 96), steel, 0, 0, -0.2);
  back.rotation.x = Math.PI / 2;

  const dialMat = new THREE.MeshStandardMaterial({ map: dialTexture(), metalness: 0.1, roughness: 0.62, envMapIntensity: 0.35 });
  mesh(new THREE.CircleGeometry(R - 0.15, 128), dialMat, 0, 0, 0.184);

  // raised hour markers (3 o'clock is the date window)
  for (let i = 0; i < 12; i++) {
    if (i === 3) continue;
    const big = i % 3 === 0;
    const a = (i * Math.PI) / 6;
    const r = 0.82;
    const m = mesh(new THREE.BoxGeometry(big ? 0.075 : 0.05, big ? 0.24 : 0.17, 0.035), steel, Math.sin(a) * r, Math.cos(a) * r, 0.2);
    m.rotation.z = -a;
    if (i === 0) {
      const twin = mesh(new THREE.BoxGeometry(0.075, 0.24, 0.035), steel, 0.11, r, 0.2);
      m.position.x = -0.11; twin.rotation.z = 0;
    }
  }

  // hands: each is a group that pivots at the centre
  function hand(w, len, tail, mat, z, inset) {
    const g = new THREE.Group();
    const geo = new THREE.BoxGeometry(w, len + tail, 0.02);
    geo.translate(0, (len - tail) / 2, 0);
    g.add(new THREE.Mesh(geo, mat));
    if (inset) {
      const lume = new THREE.BoxGeometry(w * 0.34, len * 0.62, 0.022);
      lume.translate(0, len * 0.56, 0);
      g.add(new THREE.Mesh(lume, white));
    }
    g.position.z = z;
    watch.add(g);
    return g;
  }
  const hourHand = hand(0.085, 0.52, 0.1, steel, 0.222, true);
  const minuteHand = hand(0.06, 0.84, 0.12, steel, 0.238, true);
  const secondHand = hand(0.014, 0.92, 0.26, gold, 0.254, false);
  const cap = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 32), gold, 0, 0, 0.258);
  cap.rotation.x = Math.PI / 2;

  // crystal: a faint glass disc that catches the room reflections
  const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.045, envMapIntensity: 1.2, depthWrite: false });
  mesh(new THREE.CircleGeometry(R - 0.15, 96), glass, 0, 0, 0.29);

  // crown and its guard
  const crown = mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.2, 40), steel, R + 0.12, 0, 0);
  crown.rotation.z = Math.PI / 2;
  const crownTip = mesh(new THREE.CylinderGeometry(0.09, 0.115, 0.04, 40), gold, R + 0.24, 0, 0);
  crownTip.rotation.z = -Math.PI / 2;

  // lugs
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const lug = mesh(new THREE.BoxGeometry(0.15, 0.44, 0.17), brushed, sx * 0.62, sy * 1.17, -0.03);
    lug.rotation.x = sy * -0.16;
  }

  // leather strap: short pieces that curve away behind the case
  function strap(dir) {
    const L = 0.16, N = 17;
    let y = 1.2, z = -0.02, ang = 0.12;
    for (let i = 0; i < N; i++) {
      ang += 0.068;
      const w = 1.08 - i * 0.012;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(w, L * 1.14, 0.1), leather);
      seg.position.set(0, dir * (y + (Math.cos(ang) * L) / 2), z - (Math.sin(ang) * L) / 2);
      seg.rotation.x = -dir * ang;
      watch.add(seg);
      // stitching along both edges
      if (i % 2 === 0) for (const sx of [-1, 1]) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.014, L * 0.55, 0.104), white);
        st.position.set(sx * (w / 2 - 0.07), seg.position.y, seg.position.z);
        st.rotation.x = seg.rotation.x;
        watch.add(st);
      }
      y += Math.cos(ang) * L;
      z -= Math.sin(ang) * L;
    }
  }
  strap(1); strap(-1);

  const rig = new THREE.Group();
  rig.add(watch);
  scene.add(rig);

  /* ---------- Size ---------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, 8.2 * Math.max(1, 1.02 / camera.aspect));
    camera.updateProjectionMatrix();
    draw();
  }
  new ResizeObserver(resize).observe(stage);

  /* ---------- Time ---------- */
  function setTime(smooth) {
    const d = new Date();
    const s = d.getSeconds() + (smooth ? d.getMilliseconds() / 1000 : 0);
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    secondHand.rotation.z = -(s * Math.PI) / 30;
    minuteHand.rotation.z = -(m * Math.PI) / 30;
    hourHand.rotation.z = -(h * Math.PI) / 6;
  }

  /* ---------- Pointer, drag and scroll ---------- */
  const BASE = { x: -0.2, y: -0.52 };
  const aim = { x: 0, y: 0 };
  let spin = 0, spinV = 0, dragging = false, lastX = 0;
  addEventListener('pointermove', (e) => {
    aim.x = (e.clientY / innerHeight - 0.5) * 0.34;
    aim.y = (e.clientX / innerWidth - 0.5) * 0.6;
    if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; spin += dx * 0.01; spinV = dx * 0.01; }
  }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
  addEventListener('pointerup', () => { dragging = false; });
  addEventListener('pointercancel', () => { dragging = false; });

  let progress = 0;
  function readScroll() {
    const hero = document.getElementById('top');
    progress = Math.max(0, Math.min(1, scrollY / Math.max(1, hero.offsetHeight)));
  }
  addEventListener('scroll', readScroll, { passive: true });
  readScroll();

  /* ---------- Loop ---------- */
  let visible = true, raf = 0;
  const born = performance.now();
  let last = born;
  const cur = { x: BASE.x, y: BASE.y - 2.4 };
  function draw() { renderer.render(scene, camera); }
  function frame(now) {
    raf = 0;
    const t = (now - born) / 1000;
    const intro = 1 - Math.pow(1 - Math.min(1, t / 1.9), 4);          // ease out
    if (!dragging) { spin += spinV; spinV *= 0.94; spin *= 0.985; }   // a drag settles back
    const tx = BASE.x + aim.x + Math.sin(t * 0.7) * 0.035 + progress * 0.35;
    const ty = BASE.y + aim.y + Math.sin(t * 0.45) * 0.07 + spin + progress * 1.5;
    const k = 1 - Math.exp(-Math.min(0.25, (now - last) / 1000) * 4.5);   // same speed on slow and fast screens
    last = now;
    cur.x += (tx - cur.x) * k;
    cur.y += (ty - cur.y) * k;
    rig.rotation.x = cur.x;
    rig.rotation.y = cur.y;
    rig.rotation.z = -0.09 + progress * 0.25;
    rig.position.y = Math.sin(t * 0.9) * 0.05 + progress * 0.9 + (1 - intro) * -0.8;
    rig.scale.setScalar((0.72 + 0.28 * intro) * (1 - progress * 0.18));
    setTime(true);
    draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible && !document.hidden && !reduced) raf = requestAnimationFrame(frame); };

  if (reduced) {
    rig.rotation.set(BASE.x, BASE.y, -0.09);
    const still = () => { setTime(false); draw(); };
    resize(); still();
    setInterval(still, 1000);
  } else {
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(stage);
    document.addEventListener('visibilitychange', wake);
    resize();
    wake();
  }

  /* The dial is painted with the page fonts, so paint it again once they have loaded. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { dialMat.map.dispose(); dialMat.map = dialTexture(); dialMat.needsUpdate = true; if (reduced) draw(); });
  }
}
