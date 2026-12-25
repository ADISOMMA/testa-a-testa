// Giochi di mano: canvas, riflessi e tempo.
import { clamp } from '../core.js';
import { iconImage } from '../icons.js';
import { sprite } from '../art.js';
import { sky, setTheme, makeFx } from '../scene.js';
import { sfx, buzz } from '../fx.js';
export { sky };

/** Canvas 360x480 con simulazione a passo fisso: stessa velocità a 60, 90 o 120 Hz. */
export function stage(ctx, step, draw) {
  ctx.el.innerHTML = '<p class="count" role="status"></p><canvas class="stage"></canvas>';
  const canvas = ctx.el.querySelector('canvas'), g = canvas.getContext('2d');
  const ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = 360 * ratio; canvas.height = 480 * ratio; g.scale(ratio, ratio);
  setTheme(ctx.theme);
  const fx = makeFx(ctx);
  let last = performance.now(), debt = 0;
  const frame = (now) => {
    if (ctx.over()) return;
    const dt = Math.min(0.1, Math.max(0, now - last) / 1000); last = now;
    debt = Math.min(0.1, debt + dt);
    while (debt >= 1 / 120 && !ctx.over()) { if (!fx.frozen()) step(1 / 120); debt -= 1 / 120; }
    fx.update(dt);
    g.save(); g.clearRect(0, 0, 360, 480); fx.before(g); draw(g); fx.after(g); g.restore();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return { canvas, fx, label: ctx.el.querySelector('.count') };
}

/** Tra un camino e il successivo il varco si sposta al massimo di 95: ogni percorso si può finire. */
export function makeGates(rng) {
  let y = 220;
  return Array.from({ length: 25 }, (_, i) => {
    y = clamp(y + rng.int(-95, 95), 125, 330);
    return { x: 420 + i * 205, y, gap: Math.max(122, 170 - i * 2.2) };
  });
}

export const renna = {
  id: 'renna', name: 'Renna tra i camini', kind: 'Abilità', icon: 'renna',
  rules: 'Tocca lo schermo o premi spazio per dare un colpo di zoccoli. Passa tra i camini senza toccarli: ogni camino superato vale 4 punti, e al venticinquesimo hai finito.',
  play(ctx) {
    const gates = makeGates(ctx.rng);
    const img = iconImage('renna');
    let y = 210, v = 0, passed = 0, started = false, road = 0;
    const end = () => ctx.done(passed * 4, `${passed} camini superati`);
    const { canvas, label, fx } = stage(ctx, (dt) => {
      if (!started) return;
      v += 1050 * dt; y += v * dt;
      road += (150 + passed * 2.5) * dt;
      gates.forEach((q) => { q.x -= (150 + passed * 2.5) * dt; });
      const n = gates.filter((q) => q.x + 52 < 78).length;
      if (n !== passed) { passed = n; label.textContent = `Camini: ${passed}`; sfx('point', passed); fx.say('+4', 98, y - 26); fx.burst(98, y, { count: 6 }); }
      if (passed === 25) return end();
      const hit = gates.some((q) => q.x < 114 && q.x + 52 > 82 && (y - 14 < q.y - q.gap / 2 || y + 14 > q.y + q.gap / 2));
      if (y > 468 || y < -40 || hit) fx.crash(98, clamp(y, 10, 460), end);
    }, (g) => {
      sky(g, road);
      gates.forEach((q) => {
        if (q.x > 370 || q.x < -70) return;
        const top = q.y - q.gap / 2, low = q.y + q.gap / 2;
        g.fillStyle = '#b5473a'; g.fillRect(q.x, 0, 52, top); g.fillRect(q.x, low, 52, 480 - low);
        g.fillStyle = '#8f3228';
        for (let r = 0; r < 480; r += 18) if (r + 3 < top || r > low) g.fillRect(q.x, r, 52, 3);
        g.fillStyle = 'rgba(40,8,20,.28)'; g.fillRect(q.x + 38, 0, 14, top); g.fillRect(q.x + 38, low, 14, 480 - low);
        g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(q.x, 0, 6, top); g.fillRect(q.x, low, 6, 480 - low);
        g.fillStyle = '#7c2a24'; g.fillRect(q.x - 4, top - 20, 60, 20); g.fillRect(q.x - 4, low, 60, 20);
        g.fillStyle = '#fff'; g.beginPath(); g.roundRect(q.x - 7, low - 5, 66, 13, 7); g.fill(); [6, 24, 44].forEach((d, k) => { g.beginPath(); g.arc(q.x + d, low + 6, 5 + (k % 2) * 3, 0, 7); g.fill(); });
        g.beginPath(); g.roundRect(q.x - 6, top - 4, 64, 5, 3); g.fill();
      });
      if (img.complete) { g.save(); g.translate(98, y); g.rotate(clamp(v / 900, -0.4, 0.6)); const own = sprite('renna-vola'), k = 1 + clamp(-v / 2600, -0.1, 0.14); g.scale(2 - k, k); if (own) g.drawImage(own, -34, -27, 68, 54); else g.drawImage(img, -24, -24, 48, 48); g.restore(); }
      if (!started) { g.fillStyle = '#fff'; g.font = '700 19px "Nunito Sans", sans-serif'; g.textAlign = 'center'; g.fillText('Tocca per partire', 180, 290); }
    });
    label.textContent = 'Camini: 0';
    const flap = () => { if (fx.frozen()) return; started = true; v = -330; sfx('hop'); fx.burst(86, y + 14, { count: 3, speed: 60, colors: ['#fff'] }); };
    ctx.on(canvas, 'pointerdown', (e) => { e.preventDefault(); flap(); });
    ctx.on(document, 'keydown', (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) flap(); } });
  },
};

const RUSH = 25, COAL = 3;
/** Cosa cade in 25 secondi: ritmo crescente, un pacco dorato ogni otto. Tutto arriva a terra prima della fine. */
export function makeDrops(rng) {
  const items = [];
  for (let i = 0, t = 0.2, n = 0; ; i++) {
    t += Math.max(0.3, 0.62 - i * 0.012);
    const coal = i > 2 && rng.next() < 0.24, gold = !coal && ++n % 8 === 0, speed = (200 + i * 4.5) * (gold ? 1.25 : 1);
    if (t + 470 / speed > RUSH) return items;
    items.push({ t, x: rng.int(28, 332), coal, gold, worth: coal ? 0 : gold ? 3 : 1, speed, y: -30 });
  }
}
export const regali = {
  id: 'regali', name: 'Acchiappa i pacchi', kind: 'Abilità', icon: 'regalo',
  rules: 'Sposta il sacco con il dito, il mouse o le frecce. Hai 25 secondi per prendere più pacchi che puoi: quelli dorati valgono triplo. Ogni pezzo di carbone ti ruba 3 secondi.',
  play(ctx) {
    const items = makeDrops(ctx.rng), all = items.reduce((s, i) => s + i.worth, 0);
    const box = iconImage('regalo'), golden = iconImage('regalo-oro'), keys = {};
    let x = 180, time = 0, got = 0, coal = 0, squash = 0, limit = RUSH, alarm = 5;
    const { canvas, label, fx } = stage(ctx, (dt) => {
      time += dt; squash = Math.max(0, squash - dt * 5);
      if (keys.ArrowLeft) x -= 620 * dt;
      if (keys.ArrowRight) x += 620 * dt;
      x = clamp(x, 38, 322);
      for (const i of items) {
        if (i.gone || time < i.t) continue;
        i.y += i.speed * dt;
        if (i.y > 408 && i.y < 440 && Math.abs(i.x - x) < 48) {
          i.gone = true;
          squash = 1;
          if (i.coal) { coal++; limit -= COAL; fx.shake(0.45); fx.say(`-${COAL} s`, x, 390, '#ff8fa6'); fx.burst(x, 410, { colors: ['#14101a', '#55506a'] }); sfx('bad'); buzz(45); } else { got += i.worth; fx.say(`+${i.worth}`, x, 390, i.gold ? '#ffcf33' : '#fff'); fx.burst(x, 410, i.gold ? { count: 26, speed: 210 } : {}); if (i.gold) sfx('perfect'); else sfx('point', got % 13); }
          label.textContent = `Raccolti: ${got}`;
        } else if (i.y > 510) i.gone = true;
      }
      const left = limit - time;
      if (left <= alarm && left > 0) { sfx('count'); alarm = Math.ceil(left) - 1; }
      if (left <= 0) ctx.done(clamp((100 * got) / (all * 0.9)), `Raccolti ${got} su ${all}${coal ? `, ${coal * COAL} secondi persi per il carbone` : ', senza toccare carbone'}`); // con il 90% si arriva a 100
    }, (g) => {
      sky(g);
      items.forEach((i) => {
        if (i.gone || time < i.t) return;
        const lump = i.coal && sprite('carbone');
        if (lump) g.drawImage(lump, i.x - 20, i.y - 20, 40, 40);
        else if (i.coal) {
          g.fillStyle = '#14101a'; g.strokeStyle = '#a9b6cc'; g.lineWidth = 2.5;
          g.beginPath(); g.moveTo(i.x - 15, i.y + 9); g.lineTo(i.x - 9, i.y - 13); g.lineTo(i.x + 9, i.y - 11); g.lineTo(i.x + 16, i.y + 5); g.lineTo(i.x + 3, i.y + 15); g.closePath(); g.fill(); g.stroke();
        } else if (box.complete) { g.save(); g.translate(i.x, i.y); g.rotate(Math.sin(time * 3 + i.t) * 0.25); if (i.gold) { g.fillStyle = 'rgba(255,207,51,.35)'; g.beginPath(); g.arc(0, 0, 30 + Math.sin(time * 12) * 3, 0, 7); g.fill(); } g.drawImage(i.gold && golden.complete ? golden : box, -20, -20, 40, 40); g.restore(); }
      });
      g.fillStyle = '#fff'; g.fillRect(0, 462, 360, 18);
      g.save(); g.translate(x, 468); g.scale(1 + squash * 0.12, 1 - squash * 0.14); g.translate(-x, -468);
      const sack = sprite('sacco');
      if (sack) g.drawImage(sack, x - 52, 392, 104, 80); else {
      g.fillStyle = '#d0103a'; g.beginPath(); g.moveTo(x - 38, 420); g.lineTo(x + 38, 420); g.quadraticCurveTo(x + 52, 468, x + 28, 468); g.lineTo(x - 28, 468); g.quadraticCurveTo(x - 52, 468, x - 38, 420); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - 26, 444, 7, 15, 0.2, 0, 7); g.fill();
      g.fillStyle = '#ffcf33'; g.beginPath(); g.roundRect(x - 43, 410, 86, 13, 6); g.fill(); }
      g.restore();
      const left = clamp((limit - time) / RUSH, 0, 1);
      g.fillStyle = 'rgba(10,15,45,.55)'; g.beginPath(); g.roundRect(14, 12, 332, 16, 8); g.fill();
      g.fillStyle = left < 0.2 ? '#ff3b5f' : '#ffcf33'; g.beginPath(); g.roundRect(17, 15, Math.max(10, 326 * left), 10, 5); g.fill();
    });
    label.textContent = 'Raccolti: 0';
    const follow = (e) => { const r = canvas.getBoundingClientRect(); x = ((e.clientX - r.left) / r.width) * 360; };
    ctx.on(canvas, 'pointermove', follow); ctx.on(canvas, 'pointerdown', follow);
    ctx.on(document, 'keydown', (e) => { if (e.key.startsWith('Arrow')) { keys[e.key] = true; e.preventDefault(); } });
    ctx.on(document, 'keyup', (e) => { keys[e.key] = false; });
  },
};

export const riflessi = {
  id: 'riflessi', name: 'Palla di neve al volo', kind: 'Riflessi', icon: 'pupazzo',
  rules: 'Quando il riquadro diventa giallo, toccalo più in fretta che puoi. Cinque prove. Se tocchi in anticipo, quella prova vale come un secondo intero.',
  play(ctx) {
    const waits = Array.from({ length: 5 }, () => 1200 + ctx.rng.next() * 2600), times = [];
    let at = 0, state = 'idle', timer;
    ctx.el.innerHTML = '<p class="count" role="status"></p><button class="react" type="button"></button>';
    const box = ctx.el.querySelector('.react'), label = ctx.el.querySelector('.count');
    const arm = () => {
      if (times.length === 5) {
        const avg = times.reduce((a, b) => a + b, 0) / 5;
        return ctx.done(clamp(100 - Math.max(0, avg - 260) * 0.17), `Media: ${Math.round(avg)} millisecondi`);
      }
      state = 'wait'; box.className = 'react'; box.textContent = 'Aspetta...';
      label.textContent = `Prova ${times.length + 1} di 5`;
      timer = ctx.later(() => { state = 'go'; sfx('go'); at = performance.now(); box.className = 'react go'; box.textContent = 'Ora!'; }, waits[times.length]);
    };
    const hit = () => {
      if (state === 'wait') { clearTimeout(timer); times.push(1000); ctx.bad(box); box.textContent = 'Troppo presto'; box.className = 'react no'; } else if (state === 'go') {
        const ms = Math.min(1000, Math.round(performance.now() - at)); times.push(ms); ctx.good(ms < 420 ? box : null); box.textContent = `${ms} millisecondi`; box.className = 'react';
      } else return;
      state = 'idle'; ctx.later(arm, 900);
    };
    ctx.on(box, 'pointerdown', hit);
    ctx.on(box, 'keydown', (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); hit(); } });
    arm();
  },
};

export const cronometro = {
  id: 'cronometro', name: 'Il secondo esatto', kind: 'Tempismo', icon: 'orologio',
  rules: 'Ferma il cronometro sul tempo richiesto. Dopo i primi due secondi le cifre spariscono e devi contare a mente. Tre prove.',
  play(ctx) {
    const goals = [ctx.rng.int(5, 7), ctx.rng.int(8, 10), ctx.rng.int(11, 13)];
    let n = 0, total = 0, start = 0, running = false; const errs = [];
    ctx.el.innerHTML = '<p class="count"></p><p class="watch" role="status"></p><button class="main big" type="button"></button>';
    const [label, watch, button] = ctx.el.children;
    const ready = () => { label.textContent = `Prova ${n + 1} di 3: fermati a ${goals[n]} secondi`; watch.textContent = '0,00'; button.textContent = 'Parti'; button.disabled = false; };
    const tick = () => {
      if (!running || ctx.over()) return;
      const s = (performance.now() - start) / 1000;
      watch.textContent = s < 2 ? s.toFixed(2).replace('.', ',') : '?';
      requestAnimationFrame(tick);
    };
    const hit = () => {
      if (button.disabled) return;
      if (!running) { running = true; start = performance.now(); button.textContent = 'Ferma'; return tick(); }
      running = false; button.disabled = true;
      const s = (performance.now() - start) / 1000, err = Math.abs(s - goals[n]);
      errs.push(err); total += (100 / 3) * clamp(1 - Math.max(0, err - 0.04) / 1.5, 0, 1);
      watch.textContent = s.toFixed(2).replace('.', ',');
      if (err < 0.35) ctx.good(watch); else ctx.bad(watch);
      n++;
      ctx.later(() => (n === 3 ? ctx.done(total, `Errore medio: ${(errs.reduce((a, b) => a + b) / 3).toFixed(2).replace('.', ',')} secondi`) : ready()), 1500);
    };
    ctx.on(button, 'pointerdown', hit);
    ctx.on(button, 'keydown', (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); hit(); } });
    ready();
  },
};
