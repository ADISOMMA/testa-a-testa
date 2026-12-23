// Dati veri: accesso con Google e Firestore in tempo reale.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  getFirestore, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp,
  query, orderBy, limit, where, getCountFromServer,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import { randomCode, shortName, recordRank, recordMs } from './core.js';

export function create(config) {
  const app = initializeApp(config), auth = getAuth(app), db = getFirestore(app);
  auth.languageCode = 'it';
  const me = () => auth.currentUser;
  const eventRef = (code) => doc(db, 'events', code);
  const sub = (code, kind, id) => doc(db, 'events', code, kind, id);
  const scores = (game) => collection(db, 'records', game, 'scores');
  const remember = (code, name) => setDoc(doc(db, 'users', me().uid, 'events', code), { name });
  const enter = (code) => setDoc(sub(code, 'players', me().uid), {
    name: (me().displayName || 'Senza nome').slice(0, 60), joinedAt: serverTimestamp(),
  });

  return {
    demo: false,
    onUser(cb) { onAuthStateChanged(auth, (u) => cb(u && { uid: u.uid, name: u.displayName || 'Senza nome' })); },
    signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signOut: () => signOut(auth),
    async listEvents() {
      const all = await getDocs(collection(db, 'users', me().uid, 'events'));
      return all.docs.map((d) => ({ code: d.id, name: d.data().name }));
    },
    async createEvent(d) {
      const code = randomCode();
      await setDoc(eventRef(code), { ...d, owner: me().uid, phase: 'play', order: [], picks: {}, seed: randomCode(12), createdAt: serverTimestamp() });
      await enter(code);
      await remember(code, d.name);
      return code;
    },
    async peek(code) {
      const event = await getDoc(eventRef(code));
      if (!event.exists()) return null;
      const player = await getDoc(sub(code, 'players', me().uid));
      return { event: { code, ...event.data() }, member: player.exists() };
    },
    async join(code, name) { await enter(code); await remember(code, name); },
    watch(code, cb, fail) {
      const now = {};
      const push = (key, value) => {
        now[key] = value;
        if (now.event && now.players && now.attempts && now.gifts) cb({ ...now });
      };
      const list = (kind, map) => onSnapshot(collection(db, 'events', code, kind), (s) => push(kind, s.docs.map(map)), fail);
      const stops = [
        onSnapshot(eventRef(code), (d) => push('event', { code, ...d.data() }), fail),
        list('players', (d) => ({ uid: d.id, name: d.data().name, joinedAt: d.data().joinedAt?.toMillis() ?? Date.now() })),
        list('attempts', (d) => d.data()),
        list('gifts', (d) => ({ uid: d.id, clue: d.data().clue })),
      ];
      return () => stops.forEach((stop) => stop());
    },
    updateEvent: (code, d) => updateDoc(eventRef(code), d),
    startAttempt: (code, game) => setDoc(sub(code, 'attempts', `${me().uid}_${game}`), { uid: me().uid, game, status: 'started', score: 0, ms: 0, startedAt: serverTimestamp() }),
    finishAttempt: (code, game, score, ms) => updateDoc(sub(code, 'attempts', `${me().uid}_${game}`), { status: 'done', score, ms }),
    resetAttempt: (code, uid, game) => deleteDoc(sub(code, 'attempts', `${uid}_${game}`)),
    setGift: (code, clue) => setDoc(sub(code, 'gifts', me().uid), { clue }),
    pick: (code, uid, gift) => updateDoc(eventRef(code), { [`picks.${uid}`]: gift }),
    // Classifica di sempre: una riga per persona e per gioco, con il risultato migliore.
    async saveRecord(game, score, time) {
      const ms = recordMs(time), rank = recordRank(score, ms), ref = doc(scores(game), me().uid);
      if (score <= 0) return false;
      const old = await getDoc(ref);
      if (old.exists() && old.data().rank >= rank) return false;
      await setDoc(ref, { name: shortName(me().displayName), score, ms, rank, at: serverTimestamp() });
      return true;
    },
    async records(game) {
      const [best, own] = await Promise.all([getDocs(query(scores(game), orderBy('rank', 'desc'), limit(10))), getDoc(doc(scores(game), me().uid))]);
      const top = best.docs.map((d) => ({ uid: d.id, name: d.data().name, score: d.data().score, ms: d.data().ms }));
      if (!own.exists()) return { top, mine: null };
      const { name, score, ms, rank } = own.data();
      let place = top.findIndex((r) => r.uid === me().uid) + 1;
      if (!place) place = (await getCountFromServer(query(scores(game), where('rank', '>', rank)))).data().count + 1;
      return { top, mine: { uid: me().uid, name, score, ms, place } };
    },
    removePlayer: (code, uid) => deleteDoc(sub(code, 'players', uid)),
  };
}
