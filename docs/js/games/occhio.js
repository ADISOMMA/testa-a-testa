// Memoria, osservazione e rompicapi visivi.
import { clamp } from '../core.js';
import { icon } from '../icons.js';
import { calm } from '../fx.js';

export const memoria = {
  id: 'memoria', name: 'Coppie di Natale', neutral: 'Trova le coppie', kind: 'Memoria', icon: 'pallina',
  rules: 'Trova le otto coppie girando due carte alla volta. Meno tentativi usi, più punti prendi. Hai due minuti.',
  play(ctx) {
    const set = ['stella', 'albero', 'campana', 'pallina', 'bastoncino', 'calza', 'regalo', 'pupazzo'];
    const cards = ctx.rng.shuffle([...set, ...set]);
    let open = [], found = 0, moves = 0;
    ctx.clock(120, () => ctx.done(found * 4, `${found} coppie su 8`));
    ctx.el.innerHTML = `<p class="count">Tentativi: 0</p><div class="cards">${cards.map((_, i) => `<button data-n="${i}" aria-label="Carta ${i + 1}"></button>`).join('')}</div>`;
    ctx.el.onclick = (e) => {
      const b = e.target.closest('[data-n]');
      if (!b || open.length === 2 || b.classList.contains('up')) return;
      const name = cards[b.dataset.n];
      b.classList.add('up'); b.innerHTML = icon(name); b.setAttribute('aria-label', name);
      open.push(b);
      if (open.length < 2) return;
      ctx.el.querySelector('.count').textContent = `Tentativi: ${++moves}`;
      const [x, y] = open;
      if (cards[x.dataset.n] === cards[y.dataset.n]) {
        open = []; found++;
        [x, y].forEach((c) => { c.classList.add('ok'); ctx.good(c); });
        if (found === 8) ctx.later(() => ctx.done(clamp(100 - 4 * Math.max(0, moves - 11), 35), `Finito in ${moves} tentativi`), 500);
      } else {
        ctx.sound('slide');
        ctx.later(() => {
          [x, y].forEach((c) => { c.classList.remove('up'); c.innerHTML = ''; c.setAttribute('aria-label', `Carta ${+c.dataset.n + 1}`); });
          open = [];
        }, 750);
      }
    };
  },
};

export const luci = {
  id: 'luci', name: 'Ripeti le luci', kind: 'Memoria', icon: 'candela',
  rules: 'Guarda in che ordine si accendono le quattro luci e ripetilo. Ogni giro ne aggiunge una. Al primo errore il gioco finisce.',
  play(ctx) {
    const seq = Array.from({ length: 12 }, () => ctx.rng.int(0, 3));
    const names = ['rossa', 'gialla', 'verde', 'blu'];
    let length = 3, at = 0, listening = false;
    ctx.el.innerHTML = `<p class="count" role="status"></p><div class="simon">${names.map((n, i) => `<button data-n="${i}" class="c${i}" aria-label="Luce ${n}">${i + 1}</button>`).join('')}</div>`;
    const label = ctx.el.querySelector('.count'), lamps = [...ctx.el.querySelectorAll('.simon button')];
    const flash = (i, ms) => { ctx.sound('lamp', i); lamps[i].classList.add('lit'); ctx.later(() => lamps[i].classList.remove('lit'), ms); };
    const show = () => {
      listening = false; at = 0; label.textContent = `Guarda: ${length} luci`;
      const gap = Math.max(380, 700 - length * 28);
      for (let i = 0; i < length; i++) ctx.later(() => flash(seq[i], gap * 0.62), 700 + i * gap);
      ctx.later(() => { listening = true; label.textContent = 'Tocca a te'; }, 700 + length * gap);
    };
    ctx.el.onclick = (e) => {
      const n = e.target.dataset.n;
      if (n === undefined || !listening) return;
      flash(+n, 180);
      const rounds = length - 3;
      if (+n !== seq[at]) { listening = false; ctx.bad(ctx.el.querySelector('.simon')); return ctx.later(() => ctx.done(rounds * 10, `Sequenza più lunga: ${rounds ? length - 1 : 'nessuna'}`), 500); }
      if (++at < length) return;
      if (length === 12) { listening = false; return ctx.later(() => ctx.done(100, 'Tutte e 12 le luci'), 400); }
      length++; listening = false; label.textContent = 'Giusto!'; ctx.good(label); ctx.later(show, 600);
    };
    show();
  },
};

export const intruso = {
  id: 'intruso', name: 'Trova l\'intruso', kind: 'Osservazione', icon: 'calza',
  rules: 'In ogni griglia un disegno è girato al contrario. Toccalo. Dieci griglie sempre più fitte in un minuto; ogni errore toglie 4 punti.',
  play(ctx) {
    let round = 0, wrong = 0;
    const score = () => clamp(round * 10 - wrong * 4);
    ctx.clock(60, () => ctx.done(score(), `${round} intrusi trovati, ${wrong} errori`));
    const show = () => {
      if (round === 10) return ctx.done(score(), `10 intrusi trovati, ${wrong} errori`);
      const side = Math.min(7, 3 + (round >> 1)), odd = ctx.rng.int(0, side * side - 1);
      const name = ctx.rng.pick(['calza', 'bastoncino', 'guanto']);
      ctx.el.innerHTML = `<p class="count">Griglia ${round + 1} di 10</p><div class="spot" style="--n:${side}">${Array.from({ length: side * side }, (_, i) => `<button data-n="${i}" aria-label="Disegno ${i + 1}">${icon(name, i === odd ? 'style="transform:scaleX(-1)"' : '')}</button>`).join('')}</div>`;
      ctx.el.onclick = (e) => {
        const b = e.target.closest('[data-n]');
        if (!b) return;
        if (+b.dataset.n === odd) { round++; ctx.good(b); show(); } else if (!b.disabled) { wrong++; ctx.bad(b); b.disabled = true; }
      };
    };
    show();
  },
};

export const neighbours = (n) => [n % 3 > 0 && n - 1, n % 3 < 2 && n + 1, n > 2 && n - 3, n < 6 && n + 3].filter((x) => x !== false);

export const puzzle = {
  id: 'puzzle', name: 'Il puzzle scorrevole', kind: 'Rompicapo', icon: 'bastoncino',
  rules: 'Rimetti le tessere in ordine da 1 a 8, con lo spazio vuoto in fondo. Tocca una tessera vicina al vuoto per spostarla. Hai quattro minuti e conta la velocità.',
  play(ctx) {
    const goal = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    let board = [...goal], hole = 8, before = -1, moves = 0;
    const move = (n) => { board[hole] = board[n]; board[n] = 0; hole = n; };
    for (let i = 0; i < 70 || board[8] !== 0; i++) {
      const n = ctx.rng.pick(neighbours(hole).filter((x) => x !== before));
      before = hole; move(n);
    }
    const right = () => board.filter((v, i) => v && v === goal[i]).length;
    if (right() === 8) { move(7); move(4); move(5); move(8); }
    const clock = ctx.clock(240, () => ctx.done(right() * 3, 'Tempo scaduto'));
    const draw = () => {
      ctx.el.innerHTML = `<p class="count">Mosse: ${moves}</p><div class="slide">${board.map((v, i) => v ? `<button data-n="${i}" class="${v === goal[i] ? 'ok' : ''}">${v}</button>` : '<span></span>').join('')}</div>`;
    };
    ctx.el.onclick = (e) => {
      const n = +(e.target.dataset.n ?? -1);
      if (!neighbours(hole).includes(n)) return;
      move(n); moves++; draw();
      if (right() === 8) {
        ctx.el.onclick = null; ctx.good(ctx.el.querySelector('.slide'));
        const used = (1 - clock.stop()) * 240;
        ctx.later(() => ctx.done(clamp(100 - Math.max(0, used - 40) * 0.33, 34), `Risolto in ${Math.round(used)} secondi`), 350);
      }
    };
    draw();
  },
};

const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const SIDE = 8;
/** Scivola finché un masso o il bordo non ferma la slitta. Il traguardo ferma sempre. */
export function slide(level, from, [dx, dy]) {
  let x = from % SIDE, y = Math.floor(from / SIDE);
  for (;;) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= SIDE || ny >= SIDE || level.rocks.has(ny * SIDE + nx)) break;
    x = nx; y = ny;
    if (y * SIDE + x === level.goal) break;
  }
  return y * SIDE + x;
}
export function solveIce(level) {
  const seen = new Map([[level.start, 0]]), queue = [level.start];
  while (queue.length) {
    const at = queue.shift();
    if (at === level.goal) return seen.get(at);
    for (const d of Object.values(DIRS)) {
      const to = slide(level, at, d);
      if (!seen.has(to)) { seen.set(to, seen.get(at) + 1); queue.push(to); }
    }
  }
  return Infinity;
}
export function makeIce(rng, min, max) {
  for (let tries = 0; ; tries++) {
    const cells = rng.shuffle([...Array(SIDE * SIDE).keys()]);
    const level = { start: cells[0], goal: cells[1], rocks: new Set(cells.slice(2, 2 + rng.int(9, 15))) };
    level.best = solveIce(level);
    if (level.best >= min && (level.best <= max || (tries > 3000 && level.best < 30))) return level;
  }
}

export const ghiaccio = {
  id: 'ghiaccio', name: 'Slitta sul ghiaccio', kind: 'Rompicapo', icon: 'fiocco',
  rules: 'La slitta scivola finché non incontra un masso o il bordo. Portala sulla stella in tre laghi, con meno mosse possibile. Frecce, dito o pulsanti. Hai quattro minuti.',
  play(ctx) {
    const levels = [makeIce(ctx.rng, 4, 5), makeIce(ctx.rng, 6, 7), makeIce(ctx.rng, 7, 10)];
    let n = 0, at = levels[0].start, moves = 0, total = 0, busy = false;
    ctx.clock(240, () => ctx.done(total, `${n} laghi su 3`));
    let sled, facing = 1, queue = [];
    const spot = (i) => `translate(${(i % SIDE) * 100}%, ${Math.floor(i / SIDE) * 100}%)`;
    const count = () => { ctx.el.querySelector('.count').textContent = `Lago ${n + 1} di 3, mosse ${moves}, si può fare in ${levels[n].best}`; };
    const draw = () => {
      const l = levels[n];
      queue = []; facing = 1;
      ctx.el.innerHTML = `<p class="count"></p>
        <div class="ice">${Array.from({ length: SIDE * SIDE }, (_, i) => `<span class="${l.rocks.has(i) ? 'rock' : ''}">${i === l.goal ? icon('stella') : ''}</span>`).join('')}<div class="sled" style="transform:${spot(at)}">${icon('slitta')}</div></div>
        <div class="pad"><button data-d="ArrowUp" aria-label="Su">▲</button><button data-d="ArrowLeft" aria-label="Sinistra">◀</button><button data-d="ArrowDown" aria-label="Giù">▼</button><button data-d="ArrowRight" aria-label="Destra">▶</button></div>
        <button class="link" data-d="reset">Torna alla partenza</button>`;
      sled = ctx.el.querySelector('.sled'); count();
    };
    /** La slitta percorre davvero il ghiaccio: parte piano, prende velocità e urta contro il masso. */
    const glide = (from, to, [dx, dy], then) => {
      if (dx) facing = dx;
      sled.firstElementChild.style.transform = `scaleX(${facing})`;
      sled.style.transform = spot(to);
      if (calm()) return then();
      const cells = Math.abs((to % SIDE) - (from % SIDE)) + Math.abs(Math.floor(to / SIDE) - Math.floor(from / SIDE)), time = 110 + cells * 52;
      const trail = document.createElement('i'); trail.className = 'trail';
      const [x0, y0, x1, y1] = [from % SIDE, Math.floor(from / SIDE), to % SIDE, Math.floor(to / SIDE)];
      trail.style.cssText = `left:${(Math.min(x0, x1) + 0.5) * 12.5}%;top:${(Math.min(y0, y1) + 0.5) * 12.5}%;width:${Math.abs(x1 - x0) * 12.5}%;height:${Math.abs(y1 - y0) * 12.5}%;transform-origin:${dx < 0 ? 'right' : 'left'} ${dy < 0 ? 'bottom' : 'top'}`;
      sled.before(trail);
      trail.animate([{ transform: dx ? 'scaleX(0)' : 'scaleY(0)', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 0 }], { duration: time * 2.5, easing: 'linear' }).onfinish = () => trail.remove();
      sled.animate([{ transform: spot(from) }, { transform: spot(to) }], { duration: time, easing: 'cubic-bezier(.45,.05,.75,.8)' });
      ctx.later(() => {
        sled.firstElementChild.animate([{ translate: '0 0' }, { translate: `${dx * 9}% ${dy * 9}%`, offset: 0.3 }, { translate: `${-dx * 5}% ${-dy * 5}%`, offset: 0.65 }, { translate: '0 0' }], { duration: 170 });
        then();
      }, time);
    };
    const go = (d) => {
      if (busy) { if (d !== 'reset' && queue.length < 2 && at !== levels[n]?.goal) queue.push(d); return; } // le mosse premute in anticipo aspettano il loro turno
      const l = levels[n];
      if (d === 'reset') { at = l.start; return draw(); } // le mosse già fatte restano
      const from = at, to = slide(l, at, DIRS[d]);
      if (to === at) return void (queue.length && go(queue.shift()));
      at = to; moves++; count(); ctx.sound('slide'); busy = true;
      glide(from, to, DIRS[d], arrived);
    };
    const arrived = () => {
      const l = levels[n];
      busy = false;
      if (at !== l.goal) return void (queue.length && go(queue.shift()));
      ctx.good(ctx.el.querySelector('.ice'));
      total += (100 / 3) * clamp(1 - 0.06 * (moves - l.best), 0.4, 1);
      busy = true;
      ctx.later(() => {
        busy = false; n++; moves = 0;
        if (n === 3) return ctx.done(total, 'Tre laghi su tre');
        at = levels[n].start; draw();
      }, 550);
    };
    ctx.el.onclick = (e) => e.target.dataset.d && go(e.target.dataset.d);
    ctx.on(document, 'keydown', (e) => { if (DIRS[e.key]) { e.preventDefault(); go(e.key); } });
    let p = null;
    ctx.on(ctx.el, 'pointerdown', (e) => { p = e.target.closest('.ice') ? [e.clientX, e.clientY] : null; });
    ctx.on(document, 'pointerup', (e) => {
      if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'));
    });
    draw();
  },
};
