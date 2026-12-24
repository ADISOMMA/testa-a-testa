// Fondali e particelle dei giochi su canvas (360x480).
import { sprite } from './art.js';
import { calm, sfx, buzz } from './fx.js';

const W = 360, H = 480, LOOKS = {
  natale: { sky: ['#101c44', '#27457f', '#6f7fc0'], far: '#5870ab', near: '#e8f1fb', tree: '#1d3b5f', wall: '#7a3346', snow: true },
  neutro: { sky: ['#2a1f5c', '#a3427c', '#ffa36b'], far: '#7a3f86', near: '#43285f', tree: '#2c1a47', wall: '#5b2f72', snow: false },
};
const made = {};
function paint(draw) { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); g.scale(2, 2); draw(g); return c; }
function backdrop(theme) {
  if (made[theme]) return made[theme];
  const L = LOOKS[theme], wave = (x, base, a, b) => base + a * Math.sin((x / W) * Math.PI * 2 + 1) + b * Math.sin((x / W) * Math.PI * 4);
  const hill = (g, base, a, b, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, wave(x, base, a, b)); g.lineTo(W, H); g.fill(); };
  const fir = (g, x, y, s) => { g.fillStyle = L.tree; [0, 1, 2].forEach((k) => { g.beginPath(); g.moveTo(x, y - s * (1.7 - k * 0.42)); g.lineTo(x + s * (0.3 + k * 0.13), y - s * (0.95 - k * 0.42)); g.lineTo(x - s * (0.3 + k * 0.13), y - s * (0.95 - k * 0.42)); g.fill(); }); g.fillRect(x - s * 0.06, y - s * 0.12, s * 0.12, s * 0.2); };
  made[theme] = {
    sky: paint((g) => {
      const fill = g.createLinearGradient(0, 0, 0, H); L.sky.forEach((c, i) => fill.addColorStop(i / 2, c)); g.fillStyle = fill; g.fillRect(0, 0, W, H);
      const glow = g.createRadialGradient(286, 78, 10, 286, 78, 110); glow.addColorStop(0, 'rgba(255,240,200,.55)'); glow.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = glow; g.fillRect(120, 0, 240, 220);
      g.fillStyle = '#fff6d6'; g.beginPath(); g.arc(286, 78, 27, 0, 7); g.fill();
      g.fillStyle = 'rgba(214,196,150,.5)'; [[278, 70, 5], [294, 86, 7], [290, 66, 3]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    }),
    far: paint((g) => { hill(g, 360, 22, 10, L.far); [20, 58, 150, 196, 262, 318].forEach((x, i) => fir(g, x, wave(x, 360, 22, 10) + 5, 24 + (i % 3) * 7)); }),
    near: paint((g) => {
      hill(g, 424, 12, 7, L.near);
      [[64, 34, 26], [104, 26, 34], [226, 38, 28], [268, 26, 22]].forEach(([x, w, h], i) => {
        const y = wave(x + w / 2, 424, 12, 7) + 4;
        g.fillStyle = L.wall; g.fillRect(x, y - h, w, h);
        g.fillStyle = L.snow ? '#fff' : L.tree; g.beginPath(); g.moveTo(x - 5, y - h + 2); g.lineTo(x + w / 2, y - h - 16); g.lineTo(x + w + 5, y - h + 2); g.fill();
        g.fillStyle = '#ffd866'; g.fillRect(x + 6, y - h + 8, 7, 8); if (i !== 1) g.fillRect(x + w - 13, y - h + 8, 7, 8);
      });
      [12, 176, 334].forEach((x) => fir(g, x, wave(x, 424, 12, 7) + 6, 40));
    }),
  };
  return made[theme];
}
const flakes = Array.from({ length: 34 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % H, r: 1 + (i % 4) * 0.6, v: 22 + (i % 7) * 7 }));
let theme = 'natale';
export const setTheme = (t) => { theme = LOOKS[t] ? t : 'natale'; };
/** Fondale; `scroll` in pixel fa scorrere le colline a velocità diverse. */
export function sky(g, scroll = 0, village = true) {
  const now = calm() ? 0 : performance.now() / 1000, own = sprite(`sfondo-${theme}`);
  if (own) g.drawImage(own, 0, 0, W, H);
  else {
    const b = backdrop(theme), strip = (img, k) => { const x = -((scroll * k) % W); g.drawImage(img, x, 0, W, H); if (x) g.drawImage(img, x + W, 0, W, H); };
    g.drawImage(b.sky, 0, 0, W, H);
    for (let i = 0; i < 34; i++) { g.fillStyle = `rgba(255,255,255,${0.45 + 0.4 * Math.sin(now * 1.6 + i * 2.1)})`; const s = 1 + (i % 3) * 0.7; g.fillRect((i * 97) % W, (i * 53) % 290, s, s); }
    strip(b.far, 0.15); if (village) strip(b.near, 0.4);
  }
  if (LOOKS[theme].snow) {
    g.fillStyle = 'rgba(255,255,255,.75)';
    flakes.forEach((f) => { g.beginPath(); g.arc((((f.x + Math.sin(now + f.y) * 8 - scroll * 0.6) % W) + W) % W, (f.y + now * f.v) % H, f.r, 0, 7); g.fill(); });
  }
}

/** Particelle, scosse e scritte di una partita. Non toccano mai posizioni e regole del gioco. */
export function makeFx(ctx) {
  let bits = [], texts = [], trauma = 0, frozen = false;
  const BASE = ['#ffcf33', '#ffffff', '#ff8fa6'];
  const self = {
    burst(x, y, { colors = BASE, count = 12, speed = 150 } = {}) {
      if (calm()) return;
      for (let i = 0; i < count; i++) { const a = Math.random() * 6.28, v = speed * (0.35 + Math.random() * 0.65); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: 2 + Math.random() * 3, life: 0.55, c: colors[i % colors.length] }); }
    },
    debris(x, y, w, h, c, dir) { if (!calm()) bits.push({ x, y, w, h, c, vx: dir * 70, vy: -30, spin: dir * 3, angle: 0, life: 1.2, slab: true }); },
    say(text, x, y, c = '#ffcf33') { texts.push({ text, x, y, c, life: 0.8 }); },
    shake(amount) { if (!calm()) trauma = Math.min(1, trauma + amount); },
    frozen: () => frozen,
    /** Fine partita per un urto: un attimo fermo perché si capisca cosa è successo, poi il risultato. */
    crash(x, y, then) {
      if (frozen) return;
      frozen = true; self.shake(0.8); self.burst(x, y, { count: 26, speed: 230, colors: ['#ff3b5f', '#ffcf33', '#fff'] }); sfx('thud'); buzz(70);
      ctx.later(then, 720);
    },
    update(dt) {
      trauma = Math.max(0, trauma - 1.6 * dt);
      bits.forEach((b) => { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.slab) b.angle += b.spin * dt; b.life -= dt; }); bits = bits.filter((b) => b.life > 0);
      texts.forEach((t) => { t.life -= dt; }); texts = texts.filter((t) => t.life > 0);
    },
    before(g) { const s = trauma * trauma, n = performance.now() / 1000; if (s > 0) g.translate(Math.sin(n * 51) * 11 * s, Math.sin(n * 69) * 8 * s); },
    after(g) {
      bits.forEach((b) => { g.globalAlpha = Math.min(1, b.life * 3); g.fillStyle = b.c; if (b.slab) { g.save(); g.translate(b.x + b.w / 2, b.y + b.h / 2); g.rotate(b.angle); g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); } else { g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); } });
      texts.forEach((t) => { g.globalAlpha = Math.min(1, t.life * 2.5); g.font = '400 24px "Lilita One", sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(30,10,40,.75)'; g.lineJoin = 'round'; const y = t.y - (0.8 - t.life) * 46; g.strokeText(t.text, t.x, y); g.fillStyle = t.c; g.fillText(t.text, t.x, y); });
      g.globalAlpha = 1;
    },
  };
  return self;
}
