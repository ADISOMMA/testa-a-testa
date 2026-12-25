import test from 'node:test';
import assert from 'node:assert/strict';
import { rngFrom, ranking, pickState, openings, isOver, shortName, recordRank, esc } from '../docs/js/core.js';
import { makeDrops } from '../docs/js/games/riflessi.js';
import { SAFE, makeSafe, judge, makeSeries, normalize, press } from '../docs/js/games/mente.js';
import { mark, makeSudoku, countSudoku, makeField, around, mergeBoard, makeWires, litTiles, makeSum } from '../docs/js/games/extra.js';
import { TRIPLES, compute, makePyramid, ropeBeats, CAKES, share, makeCrowd } from '../docs/js/games/party.js';
import { GAMES } from '../docs/js/games/index.js';
import { makeIce, solveIce } from '../docs/js/games/occhio.js';

test('stesso seme, stessa partita', () => {
  const a = rngFrom('x'), b = rngFrom('x');
  for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
});

test('classifica: contano solo i giochi attivi, poi partite, tempo e iscrizione', () => {
  const players = ['a', 'b', 'c'].map((uid, i) => ({ uid, name: uid, joinedAt: i }));
  const at = (uid, game, score, ms) => ({ uid, game, score, ms });
  const list = [at('a', 'quiz', 50, 900), at('b', 'quiz', 50, 100), at('c', 'tolto', 100, 1)];
  assert.deepEqual(ranking(players, list, ['quiz']).map((p) => p.uid), ['b', 'a', 'c']);
  assert.equal(ranking(players, list, ['quiz', 'tolto'])[0].uid, 'c');
});

test('nessuno resta mai con il proprio regalo', () => {
  const r = rngFrom('scelte');
  for (let n = 2; n <= 12; n++) for (let k = 0; k < 400; k++) {
    const order = r.shuffle([...Array(n).keys()].map((i) => `p${i}`)), picks = {};
    for (let i = 0; i < n; i++) {
      const s = pickState(order, picks);
      assert.equal(s.turn, order[i]);
      assert.ok(s.allowed.length > 0);
      picks[s.turn] = r.pick(s.allowed);
      assert.notEqual(picks[s.turn], s.turn);
    }
    assert.equal(new Set(Object.values(picks)).size, n);
    assert.equal(pickState(order, picks).turn, null);
  }
});

test('cassaforte: conta giusti e spostati anche con i doppioni', () => {
  assert.deepEqual(judge([...'aabb'], [...'abab']), { exact: 2, moved: 2 });
  assert.deepEqual(judge([...'aabc'], [...'daaa']), { exact: 1, moved: 1 });
});

test('indovinelli: accenti, articoli e maiuscole non contano', () => {
  assert.equal(normalize("  L'Ombrello "), 'ombrello');
  assert.equal(normalize('La Néve!'), 'neve');
});

test('serie di sei numeri interi e laghi sempre risolvibili', () => {
  for (let i = 0; i < 30; i++) {
    makeSeries(rngFrom(`s${i}`)).forEach((s) => { assert.equal(s.length, 6); assert.ok(s.every(Number.isInteger)); });
    [[4, 5], [6, 7], [7, 10]].forEach(([a, b]) => { const l = makeIce(rngFrom(`g${i}${a}`), a, b); assert.ok(solveIce(l) >= a && solveIce(l) < 30); });
  }
});

test('lampadine: premere due volte annulla', () => {
  const l = Array(16).fill(true);
  assert.deepEqual(press(press(l, 5), 5), l);
});

test('calendario: un gioco al giorno, le date restano quando si aggiungono giochi', () => {
  const start = new Date(2027, 2, 27, 9).getTime(); // a cavallo dell'ora legale
  const before = { start, daily: true, opens: openings(['a', 'b', 'c'], { start, daily: true }) };
  assert.deepEqual(Object.values(before.opens).map((t) => new Date(t).getHours()), [9, 9, 9]);
  const after = openings(['x', 'a', 'c'], { start, daily: true }, before, start);
  assert.equal(after.a, before.opens.a); assert.equal(after.c, before.opens.c);
  assert.equal(new Date(after.x).getDate(), 30);
  const late = openings(['a', 'b', 'c', 'x'], { start, daily: true }, before, start + 20 * 86400000);
  assert.ok(late.x >= start + 20 * 86400000);
});

test('senza scadenza non finisce da sola', () => {
  assert.equal(isOver({ phase: 'play', deadline: 0 }), false);
  assert.equal(isOver({ phase: 'play', deadline: 1 }), true);
  assert.equal(isOver({ phase: 'done', deadline: 0 }), true);
});

test('giochi: identificativi unici, dentro il limite delle regole', () => {
  assert.equal(new Set(GAMES.map((g) => g.id)).size, GAMES.length);
  assert.ok(GAMES.length <= 30);
  GAMES.forEach((g) => assert.ok(g.name && g.rules && g.kind && g.icon && g.play, g.id));
});

test('parola nascosta: i doppioni non vengono contati due volte', () => {
  assert.deepEqual(mark('palla', 'lilla'), [0, 0, 2, 2, 2]);
  assert.deepEqual(mark('gatto', 'tetto'), [0, 0, 2, 2, 2]);
  assert.deepEqual(mark('renna', 'nanna'), [0, 0, 2, 2, 2]);
  assert.deepEqual(mark('treno', 'notte'), [1, 1, 1, 0, 1]);
});

test('sudoku con una sola soluzione, campo e fili sempre validi', () => {
  for (let i = 0; i < 25; i++) {
    const r = rngFrom(`e${i}`), { solution, start } = makeSudoku(r);
    assert.equal(countSudoku([...solution]), 1);
    assert.equal(countSudoku([...start]), 1);
    assert.ok(start.every((v, k) => !v || v === solution[k]));
    for (let k = 0; k < 6; k++) assert.equal(new Set(solution.slice(k * 6, k * 6 + 6)).size, 6);
    const f = makeField(r);
    assert.equal(f.mines.size, 10); assert.equal(f.near[f.first], 0); assert.equal(around(0).length, 3);
    const w = makeWires(r);
    assert.equal(litTiles(w.solved).size, 25); assert.ok(litTiles(w.tiles).size < 25);
    const q = makeSum(r, i); assert.equal(new Set(q.options).size, 4); assert.ok(q.options.includes(q.answer));
  }
});

test('unisci: ogni pacco si fonde una volta per mossa', () => {
  const b = [2, 2, 4, 4, 2, 2, 2, 0, ...Array(8).fill(0)];
  const r = mergeBoard(b, 'sinistra');
  assert.deepEqual(r.board.slice(0, 8), [4, 8, 0, 0, 4, 2, 0, 0]); assert.equal(r.gained, 16);
  assert.equal(mergeBoard(r.board.map((v, i) => (i < 4 ? v : 0)), 'sinistra').moved, false);
});

test('party: piramidi risolvibili, corda saltabile, tagli e folla coerenti', () => {
  assert.equal(TRIPLES.length, 18);
  for (let i = 0; i < 60; i++) {
    const r = rngFrom(`p${i}`), p = makePyramid(r);
    assert.ok(TRIPLES.some((t) => compute(p.tiles, t) === p.target));
    const b = ropeBeats(r); assert.equal(b.length, 25);
    for (let k = 1; k < 25; k++) assert.ok(b[k] - b[k - 1] >= 0.68 - 1e-9);
    const c = makeCrowd(r, i % 5);
    assert.equal(c.people.filter((x) => x.kind === c.kind).length, c.count); assert.ok(c.options.includes(c.count) && c.options.length === 4);
    c.people.forEach((x) => assert.ok(x.start + 430 / x.speed <= c.time + 1e-9));
  }
  Object.values(CAKES).forEach((k) => { assert.equal(Math.round(share(k, 1)), 100); assert.equal(share(k, 0), 0); });
  assert.equal(Math.round(share(CAKES.tronchetto, 0.3)), 30);
});

test('classifica di sempre: ordine e nomi accorciati', () => {
  assert.ok(recordRank(80, 3600000) > recordRank(79, 0));
  assert.ok(recordRank(80, 1000) > recordRank(80, 2000));
  assert.equal(shortName('Ada Maria Rossi'), 'Ada R.'); assert.equal(shortName(' Ada '), 'Ada'); assert.equal(shortName(null), 'Senza nome');
  assert.equal(esc('<b>"'), '&lt;b&gt;&quot;');
});

test('cassaforte: cinque simboli tutti diversi', () => {
  for (let i = 0; i < 50; i++) { const c = makeSafe(rngFrom(`c${i}`)); assert.equal(new Set(c).size, 5); assert.ok(c.every((x) => SAFE.includes(x))); }
});

test('acchiappa i pacchi: tutto arriva al sacco entro 25 secondi', () => {
  for (let i = 0; i < 50; i++) {
    const d = makeDrops(rngFrom(`d${i}`));
    assert.ok(d.length > 40 && d.some((x) => x.gold) && d.some((x) => x.coal));
    d.forEach((x) => assert.ok(x.t + 470 / x.speed <= 25));
  }
});
