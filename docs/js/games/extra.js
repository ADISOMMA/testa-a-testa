// Secondo gruppo di giochi: griglie, parole, calcolo e canvas.
import { clamp } from '../core.js';
import { icon, iconImage } from '../icons.js';
import { sfx } from '../fx.js';
import { stage, sky } from './riflessi.js';

const KEYS = { ArrowUp: 'su', ArrowDown: 'giu', ArrowLeft: 'sinistra', ArrowRight: 'destra' };
/** Frecce della tastiera e dito: chiama go('su' | 'giu' | 'sinistra' | 'destra') appena il gesto è chiaro. */
function directions(ctx, area, go) {
  ctx.on(document, 'keydown', (e) => { if (KEYS[e.key]) { e.preventDefault(); go(KEYS[e.key]); } });
  let from = null;
  ctx.on(area, 'pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  ctx.on(document, 'pointerup', () => { from = null; });
  ctx.on(document, 'pointermove', (e) => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    from = null;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'destra' : 'sinistra') : (dy > 0 ? 'giu' : 'su'));
  });
}
const seconds = (clock, total) => (1 - clock.stop()) * total;

/* ---------- Parola in sei tentativi ---------- */
const WORDS5 = {
  natale: ['renna', 'gnomo', 'calza', 'stufa', 'fuoco', 'legna', 'palla', 'notte', 'dolce', 'festa', 'pacco', 'carta', 'miele', 'magia', 'cielo', 'pigna'],
  neutro: ['treno', 'piano', 'libro', 'fiume', 'porta', 'sedia', 'gatto', 'pesce', 'campo', 'vento', 'pizza', 'mondo', 'scala', 'verde', 'torta', 'barca'],
};
/** Per ogni lettera: 2 al posto giusto, 1 presente altrove, 0 assente. I doppioni contano una volta sola. */
export function mark(target, guess) {
  const out = Array(target.length).fill(0), left = [];
  [...target].forEach((c, i) => { if (guess[i] === c) out[i] = 2; else left.push(c); });
  [...guess].forEach((c, i) => {
    const at = left.indexOf(c);
    if (out[i] === 0 && at >= 0) { out[i] = 1; left.splice(at, 1); }
  });
  return out;
}
export const parola = {
  id: 'parola', name: 'La parola nascosta', kind: 'Parole', icon: 'lettere',
  rules: 'Trova la parola di cinque lettere in sei tentativi. Verde: lettera al posto giusto. Giallo con il puntino: c\'è, ma altrove. Hai cinque minuti.',
  play(ctx) {
    const target = ctx.rng.pick(WORDS5[ctx.theme] ?? WORDS5.neutro), rows = [], known = {};
    let guess = '', best = 0;
    const lost = () => ctx.done(best * 5, `La parola era ${target.toUpperCase()}`);
    ctx.clock(300, lost);
    const draw = () => {
      ctx.el.innerHTML = `<div class="words">${Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => {
        const row = rows[r], letter = row ? row.guess[c] : r === rows.length ? guess[c] : '';
        return `<span class="${row ? `m${row.marks[c]}` : ''}">${(letter || '').toUpperCase()}</span>`;
      }).join('')).join('')}</div>
      <div class="keys">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((line, i) => `<div>${[...line].map((k) => `<button data-k="${k}" class="${known[k] === undefined ? '' : `m${known[k]}`}">${k.toUpperCase()}</button>`).join('')}${i === 2 ? '<button data-k="Backspace" class="wide" aria-label="Cancella">Canc</button>' : ''}</div>`).join('')}</div>
      <button class="main" data-k="Enter" ${guess.length < 5 ? 'disabled' : ''}>Prova la parola</button>`;
    };
    const press = (k) => {
      if (k === 'Backspace') guess = guess.slice(0, -1);
      else if (/^[a-z]$/.test(k) && guess.length < 5) guess += k;
      else if (k === 'Enter' && guess.length === 5) {
        const marks = mark(target, guess);
        marks.forEach((m, i) => { known[guess[i]] = Math.max(known[guess[i]] ?? 0, m); });
        rows.push({ guess, marks }); best = Math.max(best, marks.filter((m) => m === 2).length);
        const won = guess === target; guess = ''; draw();
        if (won) ctx.good(ctx.el.querySelector('.words')); else ctx.sound('slide');
        if (won) { const n = rows.length; return void ctx.later(() => ctx.done([100, 100, 92, 80, 66, 52][n - 1], `Trovata al tentativo ${n}`), 900); }
        if (rows.length === 6) return void ctx.later(lost, 1200);
        return;
      } else return;
      draw();
    };
    const ended = () => rows.length === 6 || rows.at(-1)?.guess === target;
    ctx.el.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b && !ended()) press(b.dataset.k); };
    ctx.on(document, 'keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || ended()) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (/^[a-z]$/.test(k) || k === 'Backspace' || k === 'Enter') {
        if (k === 'Enter' && document.activeElement?.closest('.playhead')) return; // Esci resta raggiungibile da tastiera
        e.preventDefault(); press(k);
      }
    });
    draw();
  },
};

/* ---------- Sudoku 6x6 ---------- */
const boxOf = (i) => Math.floor(Math.floor(i / 6) / 2) * 2 + Math.floor((i % 6) / 3);
const PEERS = Array.from({ length: 36 }, (_, i) => [...Array(36).keys()].filter((j) => j !== i &&
  (j % 6 === i % 6 || Math.floor(j / 6) === Math.floor(i / 6) || boxOf(j) === boxOf(i))));
export function countSudoku(grid, limit = 2) {
  let cell = -1, options = null;
  for (let i = 0; i < 36; i++) if (!grid[i]) {
    const can = [1, 2, 3, 4, 5, 6].filter((v) => PEERS[i].every((j) => grid[j] !== v));
    if (!options || can.length < options.length) { cell = i; options = can; }
  }
  if (cell < 0) return 1;
  let found = 0;
  for (const v of options) {
    grid[cell] = v; found += countSudoku(grid, limit - found); grid[cell] = 0;
    if (found >= limit) break;
  }
  return found;
}
export function makeSudoku(rng) {
  const rows = rng.shuffle([0, 1, 2]).flatMap((b) => rng.shuffle([0, 1]).map((r) => b * 2 + r));
  const cols = rng.shuffle([0, 1]).flatMap((b) => rng.shuffle([0, 1, 2]).map((c) => b * 3 + c));
  const digits = rng.shuffle([1, 2, 3, 4, 5, 6]);
  const solution = rows.flatMap((r) => cols.map((c) => digits[((r % 2) * 3 + Math.floor(r / 2) + c) % 6]));
  const start = [...solution];
  let given = 36;
  for (const i of rng.shuffle([...Array(36).keys()])) {
    if (given === 15) break;
    start[i] = 0;
    if (countSudoku([...start]) === 1) given--; else start[i] = solution[i];
  }
  return { solution, start };
}
export const sudoku = {
  id: 'sudoku', name: 'Sudoku lampo', kind: 'Logica', icon: 'numeri',
  rules: 'Riempi la griglia: ogni riga, colonna e riquadro contiene i numeri da 1 a 6 una volta sola. Tocca una casella e poi un numero. Hai cinque minuti e conta la velocità.',
  play(ctx) {
    const { solution, start } = makeSudoku(ctx.rng), grid = [...start], empty = start.filter((v) => !v).length;
    let at = start.indexOf(0), wrong = false;
    const right = () => grid.filter((v, i) => !start[i] && v === solution[i]).length;
    const clock = ctx.clock(300, () => ctx.done((right() / empty) * 40, `${right()} caselle giuste su ${empty}`));
    const draw = () => {
      ctx.el.innerHTML = `<div class="sudoku">${grid.map((v, i) => `<button data-n="${i}" class="${start[i] ? 'given' : ''} ${i === at ? 'at' : ''} ${i % 6 === 2 ? 'r' : ''} ${[1, 3].includes(Math.floor(i / 6)) ? 'b' : ''}" ${start[i] ? 'disabled' : ''} aria-label="Riga ${Math.floor(i / 6) + 1}, colonna ${(i % 6) + 1}: ${v || 'vuota'}">${v || ''}</button>`).join('')}</div>
        <div class="tiles">${[1, 2, 3, 4, 5, 6].map((v) => `<button data-v="${v}">${v}</button>`).join('')}<button data-v="0" class="wide" aria-label="Svuota la casella">Canc</button></div>
        <p class="feedback" role="status">${wrong ? 'La griglia è piena, ma qualche numero non torna.' : ''}</p>`;
    };
    const put = (v) => {
      grid[at] = v; wrong = false;
      if (right() === empty) {
        const used = seconds(clock, 300); ctx.el.onclick = null; draw(); ctx.good(ctx.el.querySelector('.sudoku'));
        return void ctx.later(() => ctx.done(clamp(100 - Math.max(0, used - 90) * 0.26, 45), `Risolto in ${Math.round(used)} secondi`), 500);
      }
      wrong = grid.every(Boolean); draw(); if (wrong) ctx.bad(ctx.el.querySelector('.sudoku'));
    };
    ctx.el.onclick = (e) => {
      const { n, v } = e.target.dataset;
      if (n !== undefined) { at = +n; draw(); } else if (v !== undefined) put(+v);
    };
    ctx.on(document, 'keydown', (e) => { if (/^[1-6]$/.test(e.key) && right() < empty) put(+e.key); });
    draw();
  },
};

/* ---------- Campo minato ---------- */
export const around = (i, side = 8) => {
  const x = i % side, y = Math.floor(i / side), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const nx = x + dx, ny = y + dy;
    if ((dx || dy) && nx >= 0 && ny >= 0 && nx < side && ny < side) out.push(ny * side + nx);
  }
  return out;
};
export function makeField(rng) {
  const first = rng.pick([18, 19, 20, 21, 26, 27, 28, 29, 34, 35, 36, 37, 42, 43, 44, 45]);
  const safe = new Set([first, ...around(first)]);
  const mines = new Set(rng.shuffle([...Array(64).keys()].filter((i) => !safe.has(i))).slice(0, 10));
  return { first, mines, near: Array.from({ length: 64 }, (_, i) => around(i).filter((j) => mines.has(j)).length) };
}
export const campo = {
  id: 'campo', name: 'Sotto la neve', neutral: 'Campo minato', kind: 'Logica', icon: 'fiocco',
  rules: 'Sotto dieci caselle c\'è del carbone. Il numero dice quanto ce n\'è intorno. Scopri tutte le altre; se peschi il carbone la partita finisce. Usa la bandierina per segnare quelle sospette. Hai cinque minuti.',
  play(ctx) {
    const { first, mines, near } = makeField(ctx.rng), open = new Set(), flags = new Set();
    let flagging = false, boom = -1;
    const partial = () => ((open.size - began) / (54 - began)) * 55;
    const dig = (i) => {
      const queue = [i];
      while (queue.length) {
        const n = queue.pop();
        if (open.has(n) || flags.has(n)) continue;
        open.add(n);
        if (near[n] === 0) queue.push(...around(n));
      }
    };
    dig(first);
    const began = open.size;
    const clock = ctx.clock(300, () => ctx.done(partial(), `${open.size} caselle scoperte su 54`));
    const draw = () => {
      ctx.el.innerHTML = `<p class="count">Carbone: 10, bandierine: ${flags.size}</p><div class="mine">${near.map((v, i) => {
        const shown = open.has(i), coal = boom >= 0 && mines.has(i);
        return `<button data-n="${i}" class="${shown ? `open n${v}` : ''} ${coal ? 'coal' : ''}" aria-label="${shown ? `${v} vicini` : flags.has(i) ? 'Bandierina' : `Coperta ${i + 1}`}">${shown ? v || '' : flags.has(i) && !coal ? '<i></i>' : ''}</button>`;
      }).join('')}</div>
      <div class="row"><button class="${flagging ? 'soft' : 'main'}" data-m="0" aria-pressed="${!flagging}">Scopri</button><button class="${flagging ? 'main' : 'soft'}" data-m="1" aria-pressed="${flagging}">Bandierina</button></div>`;
    };
    const flag = (i) => { if (!open.has(i)) { if (!flags.delete(i)) flags.add(i); draw(); } };
    ctx.el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || boom >= 0) return;
      if (b.dataset.m) { flagging = b.dataset.m === '1'; return draw(); }
      const i = +b.dataset.n;
      if (flagging) return flag(i);
      if (flags.has(i) || open.has(i)) return;
      if (mines.has(i)) { boom = i; clock.stop(); draw(); ctx.sound('thud'); ctx.bad(ctx.el.querySelector('.mine')); return void ctx.later(() => ctx.done(partial(), `Carbone! ${open.size} caselle scoperte su 54`), 1100); }
      dig(i); draw();
      if (open.size === 54) {
        boom = 99; ctx.good(ctx.el.querySelector('.mine')); const used = seconds(clock, 300);
        ctx.later(() => ctx.done(clamp(100 - Math.max(0, used - 60) * 0.18, 60), `Campo ripulito in ${Math.round(used)} secondi`), 500);
      }
    };
    ctx.on(ctx.el, 'contextmenu', (e) => { const b = e.target.closest('[data-n]'); if (b && boom < 0) { e.preventDefault(); flag(+b.dataset.n); } });
    draw();
  },
};

/* ---------- Unisci i pacchi ---------- */
export function mergeBoard(board, dir) {
  const next = Array(16).fill(0); let gained = 0;
  for (let l = 0; l < 4; l++) {
    const cells = [0, 1, 2, 3].map((k) => ({ sinistra: l * 4 + k, destra: l * 4 + 3 - k, su: k * 4 + l, giu: (3 - k) * 4 + l }[dir]));
    const line = cells.map((c) => board[c]).filter(Boolean), out = [];
    while (line.length) {
      const v = line.shift();
      if (line[0] === v) { line.shift(); out.push(v * 2); gained += v * 2; } else out.push(v);
    }
    out.forEach((v, k) => { next[cells[k]] = v; });
  }
  return { board: next, gained, moved: next.some((v, i) => v !== board[i]) };
}
/** La scala delle figure: due uguali diventano la successiva, sempre un po' più grande. */
const LADDER = ['bastoncino', 'stella', 'pallina', 'campana', 'candela', 'calza', 'regalo', 'renna', 'albero', 'pupazzo'];
const step = (v) => Math.min(LADDER.length, Math.log2(v)) - 1;
export const unisci = {
  id: 'unisci', name: 'Unisci i pacchi', neutral: 'Unisci le figure', kind: 'Strategia', icon: 'regalo',
  rules: 'Fai scorrere tutta la griglia con le frecce o il dito: due figure uguali si uniscono e diventano la successiva, più grande e di maggior valore. Sotto la griglia vedi la scala. Fai più unioni che puoi in due minuti e mezzo: a 2000 punti uniti hai finito.',
  play(ctx) {
    let board = Array(16).fill(0), total = 0;
    const add = () => { const free = board.flatMap((v, i) => (v ? [] : [i])); if (free.length) board[ctx.rng.pick(free)] = ctx.rng.next() < 0.88 ? 2 : 4; };
    const end = (why) => ctx.done(total / 20, `${why}, figura più alta: ${LADDER[step(Math.max(...board))]}`);
    add(); add();
    ctx.clock(150, () => end('Tempo scaduto'));
    ctx.el.innerHTML = '<p class="count" role="status"></p><div class="merge"></div><div class="ladder" aria-hidden="true"></div><div class="pad"><button data-d="su" aria-label="Su">▲</button><button data-d="sinistra" aria-label="Sinistra">◀</button><button data-d="giu" aria-label="Giù">▼</button><button data-d="destra" aria-label="Destra">▶</button></div>';
    const area = ctx.el.querySelector('.merge');
    const draw = () => {
      ctx.el.querySelector('.count').textContent = `Punti uniti: ${total} su 2000`;
      area.innerHTML = board.map((v) => (v ? `<span class="v${step(v) + 1}" style="--z:${46 + step(v) * 6}%" role="img" aria-label="${LADDER[step(v)]}">${icon(LADDER[step(v)])}</span>` : '<span></span>')).join('');
      const top = step(Math.max(...board));
      ctx.el.querySelector('.ladder').innerHTML = LADDER.slice(0, 9).map((k, i) => `<span class="${i <= top ? 'on' : ''}">${icon(k)}</span>`).join('');
    };
    const go = (d) => {
      const r = mergeBoard(board, d);
      if (!r.moved) return;
      const old = board; board = r.board; total += r.gained; add(); draw();
      if (r.gained) { ctx.sound('point', Math.log2(r.gained)); [...area.children].forEach((c, i) => { if (r.board[i] > 2 && r.board[i] !== old[i] && r.gained >= r.board[i]) ctx.pop(c); }); } else ctx.sound('tap');
      if (total >= 2000) end('Obiettivo raggiunto');
      else if (!Object.values(KEYS).some((k) => mergeBoard(board, k).moved)) end('Nessuna mossa rimasta');
    };
    directions(ctx, area, go);
    ctx.el.onclick = (e) => e.target.dataset.d && go(e.target.dataset.d);
    draw();
  },
};

/* ---------- Calcolo e colori ---------- */
function rush(ctx, { time, plus, minus, make }) {
  let right = 0, wrong = 0, busy = false;
  const score = () => clamp(right * plus - wrong * minus);
  const text = () => `${right} giuste, ${wrong} sbagliate`;
  ctx.clock(time, () => ctx.done(score(), text()));
  const show = () => {
    const q = make(right + wrong);
    ctx.el.innerHTML = `<p class="count">${text()}</p><p class="flash">${q.html}</p><div class="options">${q.options.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div>`;
    ctx.el.onclick = (e) => {
      const b = e.target.closest('[data-i]');
      if (!b || busy) return;
      if (q.options[b.dataset.i] === q.answer) { right++; ctx.sound('point', right % 13); if (score() >= 100) return ctx.done(100, text()); return show(); }
      wrong++; busy = true; b.classList.add('no'); ctx.bad(b);
      ctx.later(() => { busy = false; show(); }, 450);
    };
  };
  show();
}
export function makeSum(rng, n) {
  const hard = Math.min(3, Math.floor(n / 5)), kind = rng.int(0, 2);
  let text, answer;
  if (kind === 0) { const a = rng.int(6, 20 + hard * 20), b = rng.int(4, 15 + hard * 15); text = `${a} + ${b}`; answer = a + b; }
  if (kind === 1) { const b = rng.int(3, 12 + hard * 12), c = rng.int(3, 15 + hard * 12); text = `${b + c} − ${b}`; answer = c; }
  if (kind === 2) { const a = rng.int(2, 6 + hard * 2), b = rng.int(3, 9); text = `${a} × ${b}`; answer = a * b; }
  const options = new Set([answer]);
  while (options.size < 4) { const o = answer + rng.pick([-10, -3, -2, -1, 1, 2, 3, 10]); if (o >= 0) options.add(o); }
  return { html: text, answer, options: rng.shuffle([...options]) };
}
export const calcolo = {
  id: 'calcolo', name: 'Conti a raffica', kind: 'Calcolo', icon: 'candela',
  rules: 'Un minuto di operazioni a mente, sempre più difficili. Ogni risposta giusta vale 5 punti, ogni errore ne toglie 3.',
  play: (ctx) => rush(ctx, { time: 60, plus: 5, minus: 3, make: (n) => makeSum(ctx.rng, n) }),
};
const INKS = { rosso: '#d0103a', blu: '#1f55c4', verde: '#0b7a45', giallo: '#e0a800' };
export const colori = {
  id: 'colori', name: 'Colore bugiardo', kind: 'Attenzione', icon: 'pallina',
  rules: 'Leggi una parola, ma devi scegliere il colore con cui è scritta, non quello che dice. 45 secondi: ogni risposta giusta vale 4 punti, ogni errore ne toglie 4. Serve distinguere rosso, blu, verde e giallo.',
  play(ctx) {
    const names = Object.keys(INKS); let last = '';
    rush(ctx, { time: 45, plus: 4, minus: 4, make: () => {
      let word, ink;
      do { word = ctx.rng.pick(names); ink = ctx.rng.next() < 0.2 ? word : ctx.rng.pick(names); } while (word + ink === last);
      last = word + ink;
      return { html: `<b style="color:${INKS[ink]}">${word.toUpperCase()}</b>`, answer: ink, options: names };
    } });
  },
};

/* ---------- Impronte: memoria visiva ---------- */
export const impronte = {
  id: 'impronte', name: 'Impronte nella neve', neutral: 'Caselle da ricordare', kind: 'Memoria', icon: 'guanto',
  rules: 'Alcune caselle si accendono per poco più di un secondo. Ritrovale tutte. Otto turni, ogni volta una in più. Al terzo errore il gioco finisce.',
  play(ctx) {
    let round = 0, errors = 0;
    const end = () => ctx.done(round * 12.5, `${round} turni completati su 8`);
    const show = () => {
      if (round === 8) return end();
      const goal = new Set(ctx.rng.shuffle([...Array(25).keys()]).slice(0, 3 + round)), found = new Set();
      let live = false;
      ctx.el.innerHTML = `<p class="count" role="status">Guarda bene</p><div class="steps">${Array.from({ length: 25 }, (_, i) => `<button data-n="${i}" class="${goal.has(i) ? 'lit' : ''}" aria-label="Casella ${i + 1}"></button>`).join('')}</div>`;
      const cells = [...ctx.el.querySelectorAll('.steps button')], label = ctx.el.querySelector('.count');
      const say = () => { label.textContent = `Turno ${round + 1} di 8: ne mancano ${goal.size - found.size}, errori ${errors} su 3`; };
      ctx.later(() => { cells.forEach((c) => c.classList.remove('lit')); live = true; say(); }, 1300 + round * 90);
      ctx.el.onclick = (e) => {
        const n = e.target.dataset.n;
        if (n === undefined || !live || found.has(+n) || e.target.classList.contains('no')) return;
        if (goal.has(+n)) {
          found.add(+n); cells[n].classList.add('lit'); ctx.sound('point', found.size); ctx.pop(cells[n]); say();
          if (found.size === goal.size) { live = false; round++; ctx.good(ctx.el.querySelector('.steps')); ctx.later(show, 650); }
        } else {
          errors++; cells[n].classList.add('no'); ctx.bad(cells[n]); say();
          if (errors === 3) { live = false; goal.forEach((g) => cells[g].classList.add('lit')); ctx.later(end, 1200); }
        }
      };
    };
    show();
  },
};

/* ---------- Il filo delle luci: ruota i pezzi ---------- */
const SIDE = 5, STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // su, destra, giù, sinistra
const turn = (m) => ((m << 1) | (m >> 3)) & 15;
export function litTiles(tiles) {
  const lit = new Set([12]), queue = [12];
  while (queue.length) {
    const i = queue.pop(), x = i % SIDE, y = Math.floor(i / SIDE);
    STEP.forEach(([dx, dy], d) => {
      const nx = x + dx, ny = y + dy, j = ny * SIDE + nx;
      if (tiles[i] & (1 << d) && nx >= 0 && ny >= 0 && nx < SIDE && ny < SIDE && tiles[j] & (1 << ((d + 2) % 4)) && !lit.has(j)) { lit.add(j); queue.push(j); }
    });
  }
  return lit;
}
export function makeWires(rng) {
  const solved = Array(25).fill(0), seen = new Set([12]), edge = [12];
  while (seen.size < 25) {
    const i = edge[rng.next() < 0.6 ? edge.length - 1 : rng.int(0, edge.length - 1)], x = i % SIDE, y = Math.floor(i / SIDE);
    const ways = [0, 1, 2, 3].filter((d) => {
      const nx = x + STEP[d][0], ny = y + STEP[d][1];
      return nx >= 0 && ny >= 0 && nx < SIDE && ny < SIDE && !seen.has(ny * SIDE + nx);
    });
    if (!ways.length) { edge.splice(edge.indexOf(i), 1); continue; }
    const d = rng.pick(ways), j = (y + STEP[d][1]) * SIDE + x + STEP[d][0];
    solved[i] |= 1 << d; solved[j] |= 1 << ((d + 2) % 4); seen.add(j); edge.push(j);
  }
  let tiles;
  do { tiles = solved.map((m) => { let t = m; for (let k = rng.int(0, 3); k > 0; k--) t = turn(t); return t; }); } while (litTiles(tiles).size > 12);
  return { solved, tiles };
}
export const filo = {
  id: 'filo', name: 'Il filo delle luci', kind: 'Rompicapo', icon: 'stella',
  rules: 'Tocca un pezzo per ruotarlo. La corrente parte dalla stella al centro: collega tutti i pezzi finché ogni luce è accesa. Hai tre minuti e conta la velocità.',
  play(ctx) {
    const { tiles } = makeWires(ctx.rng);
    let over = false;
    const clock = ctx.clock(180, () => { const n = litTiles(tiles).size; ctx.done((n / 25) * 35, `${n} pezzi collegati su 25`); });
    const draw = () => {
      const lit = litTiles(tiles);
      ctx.el.innerHTML = `<p class="count">Collegati: ${lit.size} su 25</p><div class="wires">${tiles.map((m, i) => {
        const ends = ['24 0', '48 24', '24 48', '0 24'].filter((_, d) => m & (1 << d)), color = lit.has(i) ? '#e09a00' : '#9a8d94';
        const middle = i === 12 ? '<path d="M24 10l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#d0103a"/>' : ends.length === 1 ? `<circle cx="24" cy="24" r="10" fill="${lit.has(i) ? '#ffcf33' : '#fff'}" stroke="${color}" stroke-width="4"/>` : '';
        return `<button data-n="${i}" aria-label="Pezzo ${i + 1}, ${lit.has(i) ? 'acceso' : 'spento'}"><svg viewBox="0 0 48 48" aria-hidden="true">${ends.map((p) => `<path d="M24 24L${p}" stroke="${color}" stroke-width="8" stroke-linecap="round"/>`).join('')}${middle}</svg></button>`;
      }).join('')}</div>`;
      return lit.size;
    };
    ctx.el.onclick = (e) => {
      const b = e.target.closest('[data-n]');
      if (!b || over) return;
      const n = +b.dataset.n;
      tiles[n] = turn(tiles[n]);
      const done = draw() === 25;
      ctx.el.querySelector(`[data-n="${n}"]`).focus();
      if (done) { over = true; ctx.good(ctx.el.querySelector('.wires')); const used = seconds(clock, 180); ctx.later(() => ctx.done(clamp(100 - Math.max(0, used - 40) * 0.4, 45), `Tutto acceso in ${Math.round(used)} secondi`), 700); }
    };
    draw();
  },
};

/* ---------- Canvas: trenino e torre ---------- */
export const trenino = {
  id: 'trenino', name: 'Il trenino dei regali', kind: 'Abilità', icon: 'bastoncino',
  rules: 'Guida il trenino con le frecce o trascinando il dito. Ogni regalo raccolto vale 5 punti e aggiunge un vagone. Non toccare i bordi né te stesso. A venti regali hai finito.',
  play(ctx) {
    const W = 15, H = 20, C = 24, WAY = { su: [0, -1], giu: [0, 1], sinistra: [-1, 0], destra: [1, 0] };
    let train = [[5, 10], [4, 10], [3, 10]], way = 'destra', turns = [], wait = 0, got = 0, moving = false;
    const box = iconImage('regalo');
    const place = () => { let p; do { p = [ctx.rng.int(1, W - 2), ctx.rng.int(1, H - 2)]; } while (train.some(([x, y]) => x === p[0] && y === p[1])); return p; };
    let gift = place();
    const end = () => ctx.done(got * 5, `${got} regali raccolti`);
    const { canvas, label, fx } = stage(ctx, (dt) => {
      if (!moving) return;
      wait -= dt;
      if (wait > 0) return;
      wait += Math.max(0.095, 0.19 - got * 0.005);
      if (turns.length) way = turns.shift();
      const [dx, dy] = WAY[way], head = [train[0][0] + dx, train[0][1] + dy];
      const eats = head[0] === gift[0] && head[1] === gift[1], body = eats ? train : train.slice(0, -1);
      if (head[0] < 0 || head[1] < 0 || head[0] >= W || head[1] >= H || body.some(([x, y]) => x === head[0] && y === head[1])) return fx.crash(train[0][0] * C + 12, train[0][1] * C + 12, end);
      train = [head, ...body];
      if (eats) { got++; sfx('point', got % 13); fx.say('+5', head[0] * C + 12, head[1] * C); fx.burst(head[0] * C + 12, head[1] * C + 12); label.textContent = `Regali: ${got}`; if (got === 20) return end(); gift = place(); }
    }, (g) => {
      g.fillStyle = '#e9f5fa'; g.fillRect(0, 0, 360, 480);
      g.fillStyle = '#d6eaf3'; for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) g.fillRect(x * C, y * C, C, C);
      if (box.complete) g.drawImage(box, gift[0] * C - 2, gift[1] * C - 2, C + 4, C + 4);
      [...train].reverse().forEach(([x, y], k) => {
        const i = train.length - 1 - k;
        g.fillStyle = i === 0 ? '#d0103a' : ['#0b6f71', '#7b3fa0', '#2459a6'][i % 3];
        g.fillRect(x * C + 2, y * C + 2, C - 4, C - 4);
        g.fillStyle = '#ffcf33';
        if (i === 0) { const [dx, dy] = WAY[way]; g.beginPath(); g.arc(x * C + 12 + dx * 6, y * C + 12 + dy * 6, 4, 0, 7); g.fill(); } else g.fillRect(x * C + 10, y * C + 2, 4, C - 4);
      });
      if (!moving) { g.fillStyle = '#4a0a1f'; g.font = '700 18px "Nunito Sans", sans-serif'; g.textAlign = 'center'; g.fillText('Scegli una direzione per partire', 180, 180); }
    });
    label.textContent = 'Regali: 0';
    directions(ctx, canvas, (d) => {
      const last = turns.at(-1) ?? way, [ax, ay] = WAY[last], [bx, by] = WAY[d];
      if (ax === -bx && ay === -by) return; // niente inversione secca
      moving = true;
      if (d !== last && turns.length < 2) turns.push(d);
    });
  },
};

export const torre = {
  id: 'torre', name: 'La torre di pacchi', kind: 'Tempismo', icon: 'regalo',
  rules: 'Il pacco scorre avanti e indietro: tocca lo schermo o premi spazio per lasciarlo cadere. La parte che sporge si taglia via. Ogni piano vale 5 punti, a venti hai finito.',
  play(ctx) {
    const colors = ['#d0103a', '#ffcf33', '#13adaf', '#7b3fa0', '#ff8fa6'];
    const from = ctx.rng.shuffle(Array.from({ length: 20 }, (_, i) => i % 2));
    const floors = [{ x: 100, w: 160 }];
    let now = { x: 0, w: 160, dir: 1 }, view = 0;
    const end = () => ctx.done((floors.length - 1) * 5, `${floors.length - 1} piani su 20`);
    const { canvas, label, fx } = stage(ctx, (dt) => {
      now.x += now.dir * (130 + floors.length * 11) * dt;
      if (now.x < 0) { now.x = 0; now.dir = 1; }
      if (now.x + now.w > 360) { now.x = 360 - now.w; now.dir = -1; }
      view += (Math.max(0, floors.length - 8) * 32 - view) * Math.min(1, dt * 7);
    }, (g) => {
      sky(g);
      const slab = (f, i) => {
        const y = 440 - i * 32 + view, c = colors[i % 5];
        g.fillStyle = c; g.fillRect(f.x, y, f.w, 30);
        g.fillStyle = c === '#ffcf33' ? '#d0103a' : '#ffcf33'; g.fillRect(f.x + f.w / 2 - Math.min(6, f.w / 4), y, Math.min(12, f.w / 2), 30);
      };
      g.fillStyle = '#fff'; g.fillRect(0, 470 + view, 360, 40);
      floors.forEach(slab); slab(now, floors.length);
    });
    label.textContent = 'Piani: 0';
    const drop = () => {
      if (fx.frozen()) return;
      const top = floors.at(-1);
      let left = Math.max(top.x, now.x), right = Math.min(top.x + top.w, now.x + now.w);
      if (Math.abs(now.x - top.x) < 5) { left = top.x; right = top.x + top.w; fx.say('Perfetto', left + top.w / 2, 440 - floors.length * 32 + view - 12); fx.burst(left + top.w / 2, 440 - floors.length * 32 + view, { count: 16 }); sfx('perfect'); } // quasi perfetto: non si taglia
      else sfx('thud');
      const line = 440 - floors.length * 32 + view, color = colors[floors.length % 5];
      if (right - left < 3) return fx.crash(now.x + now.w / 2, line, end);
      if (now.x < left - 0.5 && now.x + now.w > left) fx.debris(now.x, line, left - now.x, 30, color, -1);
      if (now.x + now.w > right + 0.5 && right > now.x) fx.debris(right, line, now.x + now.w - right, 30, color, 1);
      fx.shake(0.12);
      floors.push({ x: left, w: right - left });
      label.textContent = `Piani: ${floors.length - 1}`;
      if (floors.length === 21) return end();
      const side = from[floors.length - 1], w = right - left;
      now = { x: side ? 360 - w : 0, w, dir: side ? -1 : 1 };
    };
    ctx.on(canvas, 'pointerdown', (e) => { e.preventDefault(); drop(); });
    ctx.on(document, 'keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) drop(); } });
  },
};
