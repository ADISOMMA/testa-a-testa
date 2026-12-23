// Modalità prova: dati nel browser e cinque giocatori finti che giocano e scelgono da soli.
import { rngFrom, randomCode, pickState, openings, recordRank, recordMs } from './core.js';
import { GAMES } from './games/index.js';

const KEY = 'testa-a-testa-2';
const BOTS = [['nina', 'Nina', 78], ['tommaso', 'Tommaso', 64], ['giulia', 'Giulia', 71], ['pietro', 'Pietro', 45], ['marta', 'Marta', 58]];
const CLUES = ['Fa rumore solo se lo scuoti', 'Meglio non lasciarlo al sole', 'Serve soprattutto la domenica', 'È più utile di quanto sembri', 'Se lo apri a tavola, finisce subito'];
const DAY = 86400000;

export function create() {
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)); } catch { /* niente memoria: si riparte da zero */ }
  const user = { uid: 'me', name: 'Tu' };
  const watchers = new Map();
  let timer;

  let mine = {};
  try { mine = JSON.parse(localStorage.getItem(`${KEY}-record`)) || {}; } catch { /* nessun record salvato */ }
  const board = (game) => [
    ...BOTS.map(([uid, name, skill]) => { const r = rngFrom(`record${uid}${game}`); return { uid, name, score: Math.max(20, Math.min(100, skill + r.int(-12, 26))), ms: r.int(20000, 90000) }; }),
    ...(mine[game] ? [{ uid: 'me', name: 'Tu', ...mine[game] }] : []),
  ].sort((a, b) => recordRank(b.score, b.ms) - recordRank(a.score, a.ms));

  const blank = (code, d) => ({
    event: { code, owner: 'me', phase: 'play', order: [], picks: {}, seed: randomCode(12), createdAt: Date.now(), ...d },
    joinedAt: Date.now(), attempts: [], clue: null,
  });
  if (!data) {
    const make = (code, d) => blank(code, { budget: '', deadline: 0, ...d, opens: openings(d.games, d) });
    const midnight = new Date().setHours(0, 0, 0, 0);
    data = {
      REGA2345: make('REGA2345', { name: 'Secret Santa degli amici', theme: 'natale', swap: true, daily: false, start: Date.now(), deadline: Date.now() + 2 * DAY, budget: '15 euro', games: ['renna', 'quiz', 'memoria', 'cassaforte', 'regali', 'indovinelli', 'ghiaccio', 'luci'] }),
      CANE2345: make('CANE2345', { name: 'Un gioco al giorno fino all\'Epifania', theme: 'natale', swap: false, daily: true, start: midnight - 2 * DAY, deadline: midnight + 15 * DAY, games: GAMES.slice(0, 15).map((g) => g.id) }),
      SFDA2345: make('SFDA2345', { name: 'Sfida dell\'ufficio', theme: 'neutro', swap: false, daily: false, start: Date.now(), games: ['quiz', 'riflessi', 'serie', 'anagrammi', 'cronometro', 'puzzle'] }),
    };
  }

  const snapshot = (code) => {
    const e = data[code];
    if (!e) return null;
    const attempts = [...e.attempts];
    BOTS.forEach(([uid, , skill]) => GAMES.forEach(({ id }) => {
      const r = rngFrom(`${e.event.seed}${uid}${id}`);
      if (r.next() < 0.75 && e.event.opens[id] <= Date.now()) attempts.push({ uid, game: id, status: 'done', score: Math.max(5, Math.min(100, skill + r.int(-25, 22))), ms: r.int(20000, 90000) });
    }));
    return structuredClone({
      event: e.event, attempts,
      players: [{ ...user, joinedAt: e.joinedAt }, ...BOTS.map(([uid, name], i) => ({ uid, name, joinedAt: e.joinedAt + i + 1 }))],
      gifts: [...(e.clue === null ? [] : [{ uid: 'me', clue: e.clue }]), ...BOTS.map(([uid], i) => ({ uid, clue: CLUES[i] }))],
    });
  };
  const changed = (code) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* resta solo in questa pagina */ }
    watchers.get(code)?.(snapshot(code));
    clearTimeout(timer);
    const { event } = data[code];
    if (event.phase !== 'pick') return;
    const { turn, allowed } = pickState(event.order, event.picks);
    if (turn && turn !== 'me' && watchers.has(code)) {
      timer = setTimeout(() => {
        if (event.phase !== 'pick') return;
        event.picks[turn] = allowed[Math.floor(Math.random() * allowed.length)]; changed(code);
      }, 1300);
    }
  };

  return {
    demo: true,
    onUser(cb) { cb(user); },
    async signIn() {}, async signOut() {},
    async listEvents() { return Object.values(data).map(({ event }) => ({ code: event.code, name: event.name })); },
    async createEvent(d) { const code = randomCode(); data[code] = blank(code, d); changed(code); return code; },
    async peek(code) { return data[code] ? { event: data[code].event, member: true } : null; },
    async join() {},
    watch(code, cb) { watchers.set(code, cb); queueMicrotask(() => changed(code)); return () => { watchers.delete(code); clearTimeout(timer); }; },
    async updateEvent(code, d) { Object.assign(data[code].event, d); changed(code); },
    async startAttempt(code, game) { data[code].attempts.push({ uid: 'me', game, status: 'started', score: 0, ms: 0 }); changed(code); },
    async finishAttempt(code, game, score, ms) { Object.assign(data[code].attempts.find((a) => a.game === game), { status: 'done', score, ms }); changed(code); },
    async resetAttempt(code, uid, game) { data[code].attempts = data[code].attempts.filter((a) => a.game !== game); changed(code); },
    async setGift(code, clue) { data[code].clue = clue; changed(code); },
    async pick(code, uid, gift) { data[code].event.picks[uid] = gift; changed(code); },
    async saveRecord(game, score, time) {
      const ms = recordMs(time), old = mine[game];
      if (score <= 0 || (old && recordRank(score, ms) <= recordRank(old.score, old.ms))) return false;
      mine[game] = { score, ms };
      try { localStorage.setItem(`${KEY}-record`, JSON.stringify(mine)); } catch { /* resta solo in questa pagina */ }
      return true;
    },
    async records(game) {
      const all = board(game), at = all.findIndex((r) => r.uid === 'me');
      return { top: all.slice(0, 10), mine: at < 0 ? null : { ...all[at], place: at + 1 } };
    },
    async removePlayer() { throw new Error('I giocatori di prova non si possono rimuovere.'); },
  };
}
