import test from 'node:test';
import assert from 'node:assert/strict';
import { rngFrom, ranking, pickState, openings, isOver } from '../docs/js/core.js';
import { judge, makeSeries, normalize, press } from '../docs/js/games/mente.js';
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
