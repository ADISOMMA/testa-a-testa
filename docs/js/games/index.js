// Un gioco può avere `neutral`: il nome da usare quando l'evento non è natalizio (ctx.theme).
// Per aggiungere un gioco: esporta { id, name, kind, icon, rules, play(ctx) } e mettilo in questa lista.
// ctx: el (contenitore), rng (caso con seme), clock(secondi, fine), later(fn, ms), on(nodo, evento, fn),
//      over() e done(punti da 0 a 100, testo).
import * as mente from './mente.js';
import * as occhio from './occhio.js';
import * as mano from './riflessi.js';

export const GAMES = [
  mano.renna, mente.quiz, occhio.memoria, mente.cassaforte, mano.regali, mente.indovinelli,
  occhio.ghiaccio, occhio.luci, mente.anagrammi, mano.riflessi, occhio.intruso, mente.alberello,
  mano.cronometro, mente.serie, occhio.puzzle,
];
export const nameFor = (game, theme) => (theme !== 'natale' && game.neutral) || game.name;
export const gameById = (id) => GAMES.find((g) => g.id === id);
