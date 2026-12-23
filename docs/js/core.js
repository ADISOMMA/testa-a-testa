// Regole pure del gioco: nessun DOM, nessun database. Coperte da test/core.test.mjs

/** Generatore casuale con seme: stesso seme = stessa partita per tutti. */
export function rngFrom(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { next, int, shuffle, pick: (list) => list[int(0, list.length - 1)] };
}

/** I testi scritti dalle persone passano da qui prima di finire nell'HTML. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Nella classifica di sempre, aperta a tutti, il cognome resta solo come iniziale. */
export function shortName(name) {
  const [first = '', ...rest] = String(name ?? '').trim().split(/\s+/);
  const last = rest.at(-1);
  return (first ? first.slice(0, 30) + (last ? ` ${[...last][0].toUpperCase()}.` : '') : 'Senza nome');
}
/** Un numero solo per ordinare: prima i punti, a parità il tempo più breve. Lo stesso calcolo è in firestore.rules. */
export const recordRank = (score, ms) => score * 10000000 - ms;
export const recordMs = (ms) => Math.max(0, Math.min(3600000, Math.round(ms)));

export const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));

export function randomCode(length = 8) {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // senza I, L, O, 0, 1
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return [...bytes].map((b) => letters[b % letters.length]).join('');
}

/**
 * Classifica: somma dei punti nei giochi attivi. A pari punti vince chi ha
 * giocato più partite, poi chi ci ha messo meno tempo, poi chi si è iscritto prima.
 */
export function ranking(players, attempts, games) {
  return players
    .map((p) => {
      const mine = attempts.filter((a) => a.uid === p.uid && games.includes(a.game));
      return {
        ...p,
        points: mine.reduce((s, a) => s + a.score, 0),
        ms: mine.reduce((s, a) => s + (a.ms || 0), 0),
        played: mine.length,
      };
    })
    .sort((a, b) =>
      b.points - a.points || b.played - a.played || a.ms - b.ms ||
      a.joinedAt - b.joinedAt || (a.uid < b.uid ? -1 : 1));
}

/**
 * Quando si apre ogni gioco. Tutti insieme all'inizio, oppure uno al giorno alla stessa ora.
 * Modificando un calendario già creato, i giochi presenti tengono la loro data e i nuovi vanno in coda.
 */
export function openings(games, { start, daily }, before = null, now = Date.now()) {
  const opens = {};
  if (!daily) { games.forEach((g) => { opens[g] = start; }); return opens; }
  const keep = before && before.daily && before.start === start ? before.opens : {};
  const nextDay = (ms, days) => { const d = new Date(ms); d.setDate(d.getDate() + days); return d.getTime(); };
  let last = null;
  games.forEach((g) => { if (keep[g] !== undefined) { opens[g] = keep[g]; last = Math.max(last ?? 0, keep[g]); } });
  games.forEach((g) => {
    if (opens[g] !== undefined) return;
    let at = last === null ? start : nextDay(last, 1);
    while (before && last !== null && at < now) at = nextDay(at, 1);
    opens[g] = at; last = at;
  });
  return opens;
}
export const isOver = (event, now = Date.now()) => event.phase !== 'play' || (event.deadline > 0 && now >= event.deadline);

/** Di chi è il turno e quali regali può prendere. Il regalo si identifica con l'uid di chi lo porta. */
export function pickState(order, picks) {
  const taken = Object.values(picks);
  const left = order.filter((uid) => !taken.includes(uid));
  const turn = order[Object.keys(picks).length] ?? null;
  if (!turn) return { turn: null, left, allowed: [] };
  let allowed = left.filter((uid) => uid !== turn);
  // Se restano in due e il regalo dell'ultimo è ancora lì, va preso ora:
  // altrimenti l'ultimo si ritroverebbe con il proprio.
  const last = order[order.length - 1];
  if (left.length === 2 && left.includes(last)) allowed = [last];
  return { turn, left, allowed };
}
