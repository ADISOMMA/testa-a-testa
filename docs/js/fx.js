// Reazioni dell'app: suoni, coriandoli, scosse, numeri che salgono, neve. Tutto passa da qui, così resta proporzionato
// e si spegne in un punto solo. Le regole vengono dalle skill "game-feel" e "emil-design-eng" (vedi README).
import confetti from '../vendor/confetti.js';

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* vale solo per questa visita */ } };
const page = typeof document !== 'undefined'; // i test girano anche senza browser
const system = page ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true, addEventListener() {} };
const state = { sound: read('suono') !== 'no', effects: read('effetti') };
export const soundOn = () => state.sound;
export const calm = () => (state.effects ? state.effects === 'no' : system.matches);
const mark = () => { if (page) document.documentElement.dataset.calm = calm() ? 'si' : 'no'; };
mark(); system.addEventListener('change', mark);

/* ---------- Suoni sintetizzati, nessun file da scaricare ---------- */
let audio = null, out = null;
function wake() {
  if (!state.sound) return null;
  if (!audio) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx(); out = audio.createGain(); out.gain.value = 0.22; out.connect(audio.destination);
  }
  if (audio.state === 'suspended') audio.resume();
  return audio;
}
function note(freq, { to = freq, at = 0, time = 0.12, type = 'triangle', volume = 0.6 } = {}) {
  const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + time);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(g).connect(out); o.start(t); o.stop(t + time + 0.02);
}
const tune = (list, step, opt) => list.forEach((f, i) => note(f, { at: i * step, ...opt }));
const SOUNDS = {
  tap: () => note(540, { to: 480, time: 0.05, volume: 0.22 }),
  good: () => tune([660, 990], 0.07, { time: 0.14 }),
  bad: () => note(190, { to: 95, time: 0.22, type: 'sawtooth', volume: 0.32 }),
  point: (n = 0) => note(620 * 2 ** (Math.min(n, 12) / 12), { to: 930 * 2 ** (Math.min(n, 12) / 12), time: 0.1, volume: 0.5 }),
  hop: () => note(290, { to: 560, time: 0.11, type: 'sine', volume: 0.5 }),
  slide: () => note(420, { to: 210, time: 0.16, type: 'sine', volume: 0.4 }),
  thud: () => note(130, { to: 45, time: 0.25, type: 'square', volume: 0.35 }),
  perfect: () => tune([784, 988, 1319], 0.05, { time: 0.13 }),
  count: () => note(440, { time: 0.12, type: 'sine' }),
  go: () => note(880, { time: 0.28, type: 'sine' }),
  open: () => tune([392, 523, 659], 0.05, { time: 0.12, volume: 0.35 }),
  win: () => tune([523, 659, 784, 1047], 0.1, { time: 0.24 }),
  record: () => tune([523, 659, 784, 1047, 784, 1047, 1319], 0.09, { time: 0.24 }),
  meh: () => tune([392, 349, 294], 0.13, { time: 0.22, volume: 0.4 }),
  lamp: (i = 0) => note([262, 330, 392, 523][i], { time: 0.3, type: 'sine', volume: 0.7 }),
};
/** Un suono non deve mai fermare una partita. */
export function sfx(name, arg) { try { if (wake()) SOUNDS[name](arg); } catch (err) { console.warn('Suono non disponibile', err); } }
export const buzz = (ms) => { if (!calm()) navigator.vibrate?.(ms); };

/* ---------- Coriandoli, sopra anche alle finestre ---------- */
let fire = null, layer = null;
function cannon() {
  if (!layer) {
    layer = document.createElement('canvas'); layer.id = 'festa'; layer.setAttribute('aria-hidden', 'true'); layer.popover = 'manual';
    document.body.append(layer);
    fire = confetti.create(layer, { resize: true });
  }
  try { if (layer.matches(':popover-open')) layer.hidePopover(); layer.showPopover(); } catch { /* browser senza popover: resta sotto le finestre */ }
  return fire;
}
const COLORS = ['#ffcf33', '#ff3b5f', '#13adaf', '#7b3fa0', '#ffffff'];
export function party(big = false) {
  if (calm()) return;
  const go = cannon();
  go({ particleCount: big ? 110 : 55, spread: 75, startVelocity: 42, origin: { y: 0.55 }, colors: COLORS });
  if (big) [[0, 60], [1, 120]].forEach(([x, angle], i) => setTimeout(() => go({ particleCount: 60, angle, spread: 58, startVelocity: 55, origin: { x, y: 0.7 }, colors: COLORS }), 220 + i * 160));
}
export function sparkle(el, count = 14) {
  if (calm() || !el?.isConnected) return;
  const r = el.getBoundingClientRect();
  cannon()({ particleCount: count, spread: 360, startVelocity: 13, ticks: 45, scalar: 0.65, gravity: 0.7, colors: COLORS, origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } });
}

/* ---------- Movimento di singoli elementi ---------- */
const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const pop = (el, scale = 1.12) => { if (el && !calm()) el.animate([{ transform: `scale(${scale})` }, { transform: 'none' }], { duration: 260, easing: OUT }); };
export const wobble = (el) => { if (el && !calm()) el.animate([0, -8, 7, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 300, easing: 'linear' }); };
export function good(el) { sfx('good'); buzz(12); pop(el); sparkle(el); }
export function bad(el) { sfx('bad'); buzz(45); wobble(el); }
export function countUp(el, from, to, time = 900) {
  if (!el) return;
  if (calm() || from === to) { el.textContent = to; return; }
  const start = performance.now();
  const frame = (now) => {
    const k = Math.min(1, Math.max(0, now - start) / time);
    el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1 && el.isConnected) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
/** Ridisegna e fa scorrere le righe della classifica dalla vecchia alla nuova posizione. */
export function flip(root, selector, redraw) {
  const place = () => new Map([...root.querySelectorAll(selector)].map((el) => [el.dataset.uid, { el, top: el.getBoundingClientRect().top, points: Number(el.dataset.points) }]));
  const before = place(); redraw();
  if (calm()) return;
  place().forEach(({ el, top, points }, uid) => {
    const old = before.get(uid);
    if (!old) return;
    const dy = old.top - top;
    if (Math.abs(dy) > 4 && Math.abs(dy) < 1500) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });
    if (old.points !== points) countUp(el.querySelector('.pts'), old.points, points, 700);
  });
}
/** Cambio schermata sfumato, dove il browser lo permette. */
export function change(redraw) {
  if (calm() || !document.startViewTransition || document.hidden) return redraw();
  const t = document.startViewTransition(redraw);
  t.ready.catch(() => {}); t.finished.catch(() => {});
}

/* ---------- Neve dietro i titoli delle testate: si ferma quando non si vede ---------- */
let flurry = null;
/** Da richiamare dopo ogni ridisegno: sposta la stessa neve nella testata nuova. */
export function snowIn(header) {
  if (!header) return;
  if (!flurry) {
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d'); canvas.className = 'neve'; canvas.setAttribute('aria-hidden', 'true');
    const flakes = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 16 + Math.random() * 28, p: Math.random() * 6 }));
    let last = 0;
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (now - last < 33) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      canvas.hidden = calm() || document.body.dataset.look === 'neutro';
      if (canvas.hidden || document.hidden || !canvas.isConnected || document.querySelector('dialog[open]')) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.5)';
      flakes.forEach((f) => { f.y = (f.y + (f.v * dt) / Math.max(h, 1)) % 1; g.beginPath(); g.arc(f.x * w + Math.sin(now / 1400 + f.p) * 8, f.y * h, f.r, 0, 7); g.fill(); });
    };
    requestAnimationFrame(frame); flurry = canvas;
  }
  header.prepend(flurry);
}

/* ---------- Interruttori, uguali nelle pagine e nei giochi ---------- */
const ICONS = {
  suono: (on) => `<path d="M5 9h4l5-4v14l-5-4H5z" fill="currentColor"/>${on ? '<path d="M17 9q2 3 0 6M19.500 6.500q4 5.500 0 11"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}`,
  effetti: (on) => `<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${on ? 'currentColor' : 'none'}"/>${on ? '' : '<path d="M4 4l16 16"/>'}`,
};
export const toggles = () => `<span class="toggles">${[['suono', state.sound], ['effetti', !calm()]].map(([k, on]) => `<button type="button" data-fx="${k}" aria-pressed="${on}" aria-label="${k === 'suono' ? 'Suoni' : 'Effetti animati'}" title="${k === 'suono' ? 'Suoni' : 'Effetti animati'}: ${on ? 'attivi' : 'spenti'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k](on)}</svg></button>`).join('')}</span>`;
if (page) document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fx]');
  if (!b) return;
  if (b.dataset.fx === 'suono') { state.sound = !state.sound; write('suono', state.sound ? 'si' : 'no'); sfx('good'); } else { state.effects = calm() ? 'si' : 'no'; write('effetti', state.effects); mark(); }
  document.querySelectorAll('.toggles').forEach((t) => { t.outerHTML = toggles(); });
  document.querySelector(`dialog[open] [data-fx="${b.dataset.fx}"], body [data-fx="${b.dataset.fx}"]`)?.focus();
});
