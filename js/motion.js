/* Animations, made with Motion (the plain-JavaScript build of Framer Motion).
   Entrances, scroll reveals, the scroll progress bar, parallax and number count-ups.
   The page works without this file: content only waits hidden while it loads. */
import { animate, inView, scroll, stagger } from 'motion';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = [0.22, 1, 0.36, 1];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

window.__motion = true;

/* The nav turns into a white pill once the dark hero has scrolled by a little. */
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

function start() {
  if (reduced) { root.classList.remove('motion-pending'); return; }

  /* Hold everything at its starting state, then let go of the CSS guard. */
  const waiting = $$('.reveal, [data-in], [data-stagger] > *');
  waiting.forEach((el) => { el.style.opacity = '0'; });
  root.classList.remove('motion-pending');

  /* Hero: the lines rise in one after another. */
  animate('[data-in]', { opacity: [0, 1], y: [28, 0] }, { duration: 0.9, delay: stagger(0.09, { startDelay: 0.15 }), ease: EASE });

  /* Sections fade up as they come into view. */
  inView('.reveal', (el) => {
    animate(el, { opacity: [0, 1], y: [34, 0] }, { duration: 0.9, ease: EASE });
  }, { margin: '0px 0px -12% 0px' });

  /* Card rows: the children follow each other. */
  inView('[data-stagger]', (el) => {
    animate([...el.children], { opacity: [0, 1], y: [40, 0] }, { duration: 0.85, delay: stagger(0.09), ease: EASE });
  }, { margin: '0px 0px -10% 0px' });

  /* A thin progress line across the top of the page. */
  scroll(animate('.progress', { scaleX: [0, 1] }, { ease: 'linear' }));

  /* Hero copy drifts up and fades while the hero scrolls away. */
  const hero = $('.hero');
  scroll(animate('.hero-copy', { y: [0, -70], opacity: [1, 0] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
  scroll(animate('.hero-glow', { scale: [1, 1.35], opacity: [1, 0.3] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });

  /* Photos move a little slower than the page. */
  const cta = $('.cta');
  if (cta) scroll(animate('.cta-img', { y: ['-7%', '7%'] }, { ease: 'linear' }), { target: cta, offset: ['start end', 'end start'] });
  const board = $('.board');
  if (board) scroll(animate('.b-photo img', { scale: [1.14, 1] }, { ease: 'linear' }), { target: board, offset: ['start end', 'end start'] });

  /* The big footer name slides into place. */
  const word = $('.foot-word');
  if (word) scroll(animate(word, { x: ['-6%', '0%'], opacity: [0.25, 1] }, { ease: 'linear' }), { target: word, offset: ['start end', 'end end'] });

  /* Numbers count up once. */
  $$('[data-countup]').forEach((el) => {
    const to = parseInt(el.textContent, 10);
    if (!to) return;
    inView(el, () => {
      animate(0, to, { duration: 1.4, ease: EASE, onUpdate: (v) => { el.textContent = Math.round(v); } });
    });
  });

  /* Shop grid: new cards settle in whenever the list changes. */
  let first = true;
  const settle = () => {
    const cards = $$('#grid .card:not([data-seen])');
    cards.forEach((c) => { c.dataset.seen = '1'; });
    if (first) { first = false; return; }
    if (cards.length) animate(cards.slice(0, 16), { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, delay: stagger(0.03), ease: EASE });
  };
  document.addEventListener('sz:grid', settle);
  settle();

  /* The cart button gives a small nod when something is added. */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-add]')) return;
    animate('.cart-btn', { scale: [1, 1.22, 1], rotate: [0, -10, 0] }, { duration: 0.5, ease: EASE });
  });
}

/* The product rows are drawn after the catalog loads, so wait for that. */
if (window.__szReady) start();
else {
  document.addEventListener('sz:ready', start, { once: true });
  setTimeout(() => { if (!window.__szReady) start(); }, 4000);
}
