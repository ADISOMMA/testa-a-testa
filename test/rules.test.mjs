// Richiede l'emulatore di Firestore (Java): npm run test:rules
import test, { before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, getDoc, getDocs, collection, serverTimestamp } from 'firebase/firestore';

let env;
const db = (uid) => env.authenticatedContext(uid).firestore();
const event = (extra = {}) => ({ name: 'Prova', budget: '', deadline: Date.now() + 1e6, start: 0, opens: { quiz: 0, luci: Date.now() + 1e6 }, daily: false, swap: true, theme: 'natale', games: ['quiz', 'luci'], owner: 'ada', phase: 'play', order: [], picks: {}, seed: 'x', ...extra });
const start = (uid) => ({ uid, game: 'quiz', status: 'started', score: 0, ms: 0, startedAt: serverTimestamp() });

before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-testa-a-testa', firestore: { rules: readFileSync('firestore.rules', 'utf8') } }); });
after(() => env?.cleanup());

test('iscrizione, tentativo unico e punteggi validi', async () => {
  await assertSucceeds(setDoc(doc(db('ada'), 'events/E1'), event()));
  await assertFails(setDoc(doc(db('eva'), 'events/E9'), event()));
  await assertFails(getDocs(collection(db('bea'), 'events')));
  for (const uid of ['ada', 'bea']) await assertSucceeds(setDoc(doc(db(uid), `events/E1/players/${uid}`), { name: uid, joinedAt: serverTimestamp() }));
  await assertFails(getDocs(collection(db('eva'), 'events/E1/attempts')));
  await assertFails(setDoc(doc(db('bea'), 'events/E1/attempts/bea_luci'), { ...start('bea'), game: 'luci' })); // non ancora aperto
  const mine = doc(db('bea'), 'events/E1/attempts/bea_quiz');
  await assertSucceeds(setDoc(mine, start('bea')));
  await assertFails(updateDoc(mine, { status: 'done', score: 101, ms: 5 }));
  await assertSucceeds(updateDoc(mine, { status: 'done', score: 80, ms: 5 }));
  await assertFails(updateDoc(mine, { status: 'done', score: 100, ms: 5 }));
  await assertFails(setDoc(doc(db('ada'), 'events/E1/attempts/bea_quiz'), start('bea')));
  await assertFails(updateDoc(doc(db('bea'), 'events/E1'), { name: 'Mio' }));
});

test('scelta: solo al proprio turno, mai il proprio, penultimo obbligato', async () => {
  await env.withSecurityRulesDisabled(async (c) => {
    await setDoc(doc(c.firestore(), 'events/E2'), event({ owner: 'zoe', phase: 'pick', order: ['ada', 'bea', 'cleo'] }));
  });
  const pick = (uid, who, gift) => updateDoc(doc(db(uid), 'events/E2'), { [`picks.${who}`]: gift });
  await assertFails(pick('bea', 'bea', 'ada'));
  await assertFails(pick('ada', 'ada', 'ada'));
  await assertFails(pick('ada', 'bea', 'cleo'));
  await assertSucceeds(pick('ada', 'ada', 'bea'));
  await assertFails(pick('bea', 'bea', 'ada')); // lascerebbe Cleo con il proprio
  await assertSucceeds(pick('bea', 'bea', 'cleo'));
  await assertSucceeds(pick('cleo', 'cleo', 'ada'));
  await assertSucceeds(getDoc(doc(db('ada'), 'events/E2')));
});

test('classifica di sempre: solo la propria riga e solo se migliora', async () => {
  const mine = doc(db('ada'), 'records/quiz/scores/ada'), row = (score, ms) => ({ name: 'Ada L.', score, ms, rank: score * 10000000 - ms, at: serverTimestamp() });
  await assertSucceeds(setDoc(mine, row(60, 5000)));
  await assertFails(setDoc(mine, row(50, 5000)));
  await assertFails(setDoc(mine, { ...row(70, 5000), rank: 999999999999 }));
  await assertSucceeds(setDoc(mine, row(60, 4000)));
  await assertFails(setDoc(doc(db('eva'), 'records/quiz/scores/ada'), row(100, 1)));
  await assertSucceeds(getDocs(collection(db('eva'), 'records/quiz/scores')));
  await assertFails(getDocs(collection(env.unauthenticatedContext().firestore(), 'records/quiz/scores')));
});
