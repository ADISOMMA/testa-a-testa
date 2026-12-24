// Prove rapide da serata tra amici e un rompicapo di conti. Meccaniche classiche, regole e disegni nostri.
import { clamp } from '../core.js';
import { iconImage } from '../icons.js';
import { stage, sky } from './riflessi.js';
import { sfx } from '../fx.js';

/* ---------- La piramide dei conti ---------- */
const AT = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2], [3, 3]];
const indexOf = (r, c) => AT.findIndex(([y, x]) => y === r && x === c);
/** Tutte le terne in linea retta, nei due versi. */
export const TRIPLES = AT.flatMap(([r, c], i) => [[0, 1], [1, 0], [1, 1]].flatMap(([dr, dc]) => {
  const b = indexOf(r + dr, c + dc), d = indexOf(r + 2 * dr, c + 2 * dc);
  return b < 0 || d < 0 ? [] : [[i, b, d], [d, b, i]];
}));
export const compute = (tiles, path) => path.reduce((v, i) => {
  const { op, n } = tiles[i];
  return op === '+' ? v + n : op === '−' ? v - n : v * n;
}, 10);
export function makePyramid(rng) {
  for (;;) {
    const tiles = AT.map(() => { const op = rng.pick(['+', '+', '−', '−', '×']); return { op, n: op === '×' ? rng.int(2, 3) : rng.int(1, 9) }; });
    const path = rng.pick(TRIPLES), target = compute(tiles, path);
    const ways = TRIPLES.filter((t) => compute(tiles, t) === target).length;
    if (target > 0 && target < 100 && ways <= 3) return { tiles, target };
  }
}
export const piramide = {
  id: 'piramide', name: 'La piramide dei conti', kind: 'Logica', icon: 'albero',
  rules: 'Si parte da 10. Scegli tre pacchi vicini e in linea retta, nell\'ordine giusto, per arrivare al numero richiesto: i calcoli si fanno uno dopo l\'altro. Sei piramidi in quattro minuti. Ogni errore toglie 3 punti.',
  play(ctx) {
    let round = 0, wrong = 0, path = [], puzzle = makePyramid(ctx.rng), busy = false;
    const score = () => clamp((round * 100) / 6 - wrong * 3), text = () => `${round} piramidi su 6, ${wrong} errori`;
    ctx.clock(240, () => ctx.done(score(), text()));
    const draw = (state = '') => {
      const sum = path.length ? `10 ${path.map((i) => `${puzzle.tiles[i].op} ${puzzle.tiles[i].n}`).join(' ')}${path.length === 3 ? ` = ${compute(puzzle.tiles, path)}` : ''}` : 'Si parte da 10';
      ctx.el.innerHTML = `<p class="count">Piramide ${round + 1} di 6, errori ${wrong}</p><p class="flash">${puzzle.target}</p>
        <div class="pyramid">${[0, 1, 2, 3].map((r) => `<div>${AT.map(([y], i) => (y === r ? `<button data-n="${i}" class="${path.includes(i) ? `at ${state}` : ''}">${puzzle.tiles[i].op}${puzzle.tiles[i].n}</button>` : '')).join('')}</div>`).join('')}</div>
        <p class="count" role="status">${sum}</p>`;
    };
    ctx.el.onclick = (e) => {
      const n = e.target.dataset.n;
      if (n === undefined || busy) return;
      if (path.includes(+n)) { path = path.slice(0, path.indexOf(+n)); return draw(); }
      const next = [...path, +n];
      if (!TRIPLES.some((t) => next.every((v, i) => t[i] === v))) { path = [+n]; return draw(); } // non in linea: si ricomincia da qui
      path = next;
      if (path.length < 3) return draw();
      busy = true;
      const ok = compute(puzzle.tiles, path) === puzzle.target;
      draw(ok ? 'ok' : 'no'); if (ok) ctx.good(ctx.el.querySelector('.pyramid')); else ctx.bad(ctx.el.querySelector('.pyramid'));
      ctx.later(() => {
        busy = false; path = [];
        if (ok) { round++; if (round === 6) return ctx.done(score(), text()); puzzle = makePyramid(ctx.rng); } else wrong++;
        draw();
      }, ok ? 700 : 1000);
    };
    draw();
  },
};

/* ---------- Salta la corda ---------- */
const AIR = 0.46;
/** Istanti in cui la corda tocca terra: sempre più fitti, con qualche cambio di ritmo. */
export function ropeBeats(rng) {
  const beats = [1.9];
  for (let i = 1; i < 25; i++) beats.push(beats.at(-1) + Math.max(0.68, (1.25 - i * 0.02) * (0.84 + rng.next() * 0.32)));
  return beats;
}
export const corda = {
  id: 'corda', name: 'Salta la corda', kind: 'Tempismo', icon: 'renna',
  rules: 'Tocca lo schermo o premi spazio per saltare quando la corda passa sotto. Il ritmo cambia e diventa più veloce. Ogni salto vale 4 punti, a venticinque hai finito.',
  play(ctx) {
    const beats = ropeBeats(ctx.rng), deer = iconImage('renna'), man = iconImage('pupazzo');
    let time = 0, next = 0, jump = -9, started = false;
    const height = () => { const t = (time - jump) / AIR; return t >= 0 && t <= 1 ? 84 * 4 * t * (1 - t) : 0; };
    const { canvas, label, fx } = stage(ctx, (dt) => {
      if (!started) return;
      time += dt;
      if (time < beats[next]) return;
      if (height() < 10) return fx.crash(180, 390, () => ctx.done(next * 4, `${next} salti`));
      next++; label.textContent = `Salti: ${next}`; sfx('point', next % 13); fx.say('+4', 180, 300);
      if (next === 25) ctx.done(100, 'Venticinque salti di fila');
    }, (g) => {
      sky(g, 0, false);
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 398); g.quadraticCurveTo(180, 380, 360, 398); g.lineTo(360, 480); g.lineTo(0, 480); g.fill();
      const before = next ? beats[next - 1] : beats[0] - 1.25, turnNow = ((time - before) / (beats[Math.min(next, 24)] - before)) * Math.PI * 2;
      const low = Math.cos(turnNow), y = 300 + low * 98; // 1 = a terra, -1 = in alto
      const rope = () => { g.strokeStyle = '#ffcf33'; g.lineWidth = 5; g.beginPath(); g.moveTo(52, 330); g.quadraticCurveTo(180, 330 + (y - 330) * 2, 308, 330); g.stroke(); };
      const behind = Math.sin(turnNow) > 0;
      if (behind) rope();
      if (man.complete) { g.drawImage(man, 4, 306, 92, 92); g.drawImage(man, 264, 306, 92, 92); }
      g.fillStyle = 'rgba(37,64,107,.25)'; g.beginPath(); g.ellipse(180, 400, 30 - height() / 6, 7, 0, 0, 7); g.fill();
      if (deer.complete) g.drawImage(deer, 143, 322 - height(), 74, 74);
      if (!behind) rope();
      if (!started) { g.fillStyle = '#fff'; g.font = '700 19px "Nunito Sans", sans-serif'; g.textAlign = 'center'; g.fillText('Tocca per far girare la corda', 180, 200); }
    });
    label.textContent = 'Salti: 0';
    const hop = () => { if (fx.frozen()) return; if (!started) { started = true; return; } if (time - jump > AIR) { jump = time; sfx('hop'); fx.burst(180, 398, { count: 5, speed: 70, colors: ['#fff'] }); } };
    ctx.on(canvas, 'pointerdown', (e) => { e.preventDefault(); hop(); });
    ctx.on(document, 'keydown', (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) hop(); } });
  },
};

/* ---------- Il taglio perfetto ---------- */
// Profilo della torta: altezza (0-1) in ogni punto da sinistra a destra.
export const CAKES = {
  tronchetto: () => 0.62,
  fetta: (x) => 0.12 + 0.88 * x,
  cupola: (x) => Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2)),
  montagna: (x) => (x < 0.35 ? x / 0.35 : (1 - x) / 0.65),
  gradini: (x) => (x < 0.3 ? 0.4 : x < 0.55 ? 1 : x < 0.8 ? 0.7 : 0.3),
};
export function share(cake, cut) {
  let left = 0, all = 0;
  for (let i = 0; i < 1000; i++) { const h = cake((i + 0.5) / 1000); all += h; if (i < cut * 1000) left += h; }
  return (left / all) * 100;
}
export const taglio = {
  id: 'taglio', name: 'Il taglio perfetto', kind: 'Occhio', icon: 'campana',
  rules: 'Taglia la torta in modo che la parte a sinistra sia la percentuale richiesta. Sposta il coltello e conferma. Cinque torte di forme diverse: più sei preciso, più punti prendi.',
  play(ctx) {
    const names = ctx.rng.shuffle(Object.keys(CAKES)), errors = [];
    let round = 0, total = 0;
    ctx.clock(120, () => ctx.done(total, `Tempo scaduto, ${round} torte su 5`));
    const show = () => {
      if (round === 5) return ctx.done(total, `Errore medio: ${(errors.reduce((a, b) => a + b) / 5).toFixed(1).replace('.', ',')} punti percentuali`);
      const cake = CAKES[names[round]], goal = ctx.rng.pick([20, 25, 30, 35, 40, 60, 65, 70, 75, 80]);
      const top = Array.from({ length: 101 }, (_, i) => `${10 + i * 3.4},${210 - cake(Math.min(0.9999, i / 100)) * 180}`).join(' ');
      ctx.el.innerHTML = `<p class="count">Torta ${round + 1} di 5</p><p class="question">Lascia a sinistra il ${goal}%</p>
        <svg class="cake" viewBox="0 0 360 230" aria-hidden="true"><defs><clipPath id="sx"><rect x="0" y="0" width="180" height="230"/></clipPath></defs>
          <polygon points="10,210 ${top} 350,210" fill="#a8642f"/><polygon class="part" points="10,210 ${top} 350,210" fill="#d0103a" clip-path="url(#sx)" opacity="0"/>
          <polyline points="${top}" fill="none" stroke="#ff8fa6" stroke-width="10" stroke-linejoin="round"/><path d="M2 212h356v6H2z" fill="#4a0a1f"/><path class="knife" d="M180 6v212" stroke="#4a0a1f" stroke-width="3" stroke-dasharray="7 5"/></svg>
        <input id="coltello" type="range" min="0" max="1000" value="500" aria-label="Posizione del coltello"><button class="main">Taglia</button><p class="feedback" role="status"></p>`;
      const range = ctx.el.querySelector('input'), knife = ctx.el.querySelector('.knife'), button = ctx.el.querySelector('button'), svg = ctx.el.querySelector('svg');
      const x = () => 10 + (range.value / 1000) * 340;
      const move = () => knife.setAttribute('d', `M${x()} 6v212`);
      range.oninput = move;
      svg.onpointerdown = svg.onpointermove = (e) => {
        if (button.disabled || (e.type === 'pointermove' && !e.buttons)) return;
        const r = svg.getBoundingClientRect();
        range.value = (((e.clientX - r.left) / r.width) * 360 - 10) / 0.34; move();
      };
      button.onclick = () => {
        button.disabled = range.disabled = true;
        const got = share(cake, range.value / 1000), err = Math.abs(got - goal), points = 20 * clamp(1 - Math.max(0, err - 1) / 12, 0, 1);
        errors.push(err); total += points; round++; if (err < 4) ctx.good(svg); else ctx.bad(svg);
        ctx.el.querySelector('#sx rect').setAttribute('width', x()); ctx.el.querySelector('.part').setAttribute('opacity', 0.85);
        ctx.el.querySelector('.feedback').textContent = `Hai tagliato il ${got.toFixed(1).replace('.', ',')}%: ${Math.round(points)} punti su 20.`;
        ctx.later(show, 1900);
      };
    };
    show();
  },
};

/* ---------- Conta la folla ---------- */
export function makeCrowd(rng, round) {
  const kinds = rng.shuffle(['renna', 'pupazzo', 'albero', 'campana']).slice(0, 3), count = rng.int(4 + round, 7 + round * 2);
  const list = [...Array(count).fill(kinds[0]), ...Array(rng.int(3, 4 + round)).fill(kinds[1]), ...Array(rng.int(2, 3 + round)).fill(kinds[2])];
  const people = rng.shuffle(list).map((kind, i, all) => ({
    kind, start: (i / all.length) * 3.4 + rng.next() * 0.3, dir: rng.pick([-1, 1]), speed: 175 + round * 14 + rng.next() * 50, y: rng.int(70, 410),
  }));
  const options = new Set([count]);
  while (options.size < 4) { const o = count + rng.int(-3, 3); if (o > 0) options.add(o); }
  return { kind: kinds[0], count, people, options: [...options].sort((a, b) => a - b), time: 3.7 + 430 / (175 + round * 14) };
}
const PLURAL = { renna: 'le renne', pupazzo: 'i pupazzi di neve', albero: 'gli alberi', campana: 'le campane' };
export const folla = {
  id: 'folla', name: 'Conta la folla', kind: 'Osservazione', icon: 'pupazzo',
  rules: 'Tante figure attraversano lo schermo per pochi secondi: conta solo quelle richieste. Cinque turni sempre più affollati. La risposta esatta vale 20 punti, sbagliare di uno ne vale 6.',
  play(ctx) {
    const img = Object.fromEntries(Object.keys(PLURAL).map((k) => [k, iconImage(k)]));
    let round = 0, total = 0, right = 0, crowd = makeCrowd(ctx.rng, 0), time = -1.6, asking = false;
    const { label } = stage(ctx, (dt) => {
      if (asking) return;
      time += dt;
      if (time > crowd.time) ask();
    }, (g) => {
      sky(g);
      if (time < 0) {
        g.fillStyle = '#fff'; g.font = '800 22px "Nunito Sans", sans-serif'; g.textAlign = 'center'; g.fillText(`Conta ${PLURAL[crowd.kind]}`, 180, 180);
        if (img[crowd.kind].complete) g.drawImage(img[crowd.kind], 140, 200, 80, 80);
        return;
      }
      crowd.people.forEach((p) => {
        const go = (time - p.start) * p.speed;
        if (go < 0 || go > 430) return;
        const x = p.dir > 0 ? go - 35 : 395 - go;
        if (img[p.kind].complete) g.drawImage(img[p.kind], x - 25, p.y - 25 + Math.sin(go / 14) * 5, 50, 50);
      });
    });
    const box = document.createElement('div'); box.className = 'options four'; ctx.el.append(box);
    const intro = () => { asking = false; box.innerHTML = ''; label.textContent = `Turno ${round + 1} di 5: conta ${PLURAL[crowd.kind]}`; };
    const ask = () => { asking = true; label.textContent = `Quanti erano ${PLURAL[crowd.kind]}?`.replace('Quanti erano le', 'Quante erano le'); box.innerHTML = crowd.options.map((o) => `<button data-o="${o}">${o}</button>`).join(''); };
    box.onclick = (e) => {
      const o = e.target.dataset.o;
      if (o === undefined || e.target.disabled) return;
      const off = Math.abs(o - crowd.count);
      total += off === 0 ? 20 : off === 1 ? 6 : 0; if (!off) { right++; ctx.good(e.target); } else ctx.bad(e.target);
      box.querySelectorAll('button').forEach((b) => { b.disabled = true; if (+b.dataset.o === crowd.count) b.classList.add('ok'); else if (b === e.target) b.classList.add('no'); });
      ctx.later(() => {
        round++;
        if (round === 5) return ctx.done(total, `${right} conteggi esatti su 5`);
        crowd = makeCrowd(ctx.rng, round); time = -1.6; intro();
      }, 1100);
    };
    intro();
  },
};
