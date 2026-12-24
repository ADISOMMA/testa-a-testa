// Cornice comune dei minigiochi: regole, timer, tentativo ufficiale, risultato.
import { rngFrom, randomCode, esc } from './core.js';
import { icon } from './icons.js';
import { nameFor, colorFor } from './games/index.js';
import { art } from './art.js';
import { sfx, good, bad, pop, party, countUp, toggles, calm } from './fx.js';

/** Avvia un gioco dentro `el` e restituisce stop(). onDone riceve (punti interi, testo, millisecondi). */
export function mount(game, { el, bar, seed, theme = 'natale', onDone }) {
  let over = false;
  const timers = new Set(), off = [], t0 = performance.now();
  const stop = () => { over = true; timers.forEach(clearTimeout); off.forEach((f) => f()); el.onclick = null; };
  const ctx = {
    el, theme, rng: rngFrom(seed), over: () => over,
    later(fn, ms) {
      const id = setTimeout(() => { timers.delete(id); if (!over) fn(); }, ms);
      timers.add(id); return id;
    },
    // Reazioni: ctx.good / ctx.bad sull'elemento toccato, ctx.sound per il resto.
    good, bad, pop, sound: sfx,
    on(node, type, fn) { node.addEventListener(type, fn); off.push(() => node.removeEventListener(type, fn)); },
    clock(seconds, end) {
      const from = performance.now(), fill = document.createElement('i');
      bar.replaceChildren(fill);
      const left = () => Math.max(0, 1 - (performance.now() - from) / 1000 / seconds);
      const paint = setInterval(() => { fill.style.transform = `scaleX(${left()})`; }, 100);
      off.push(() => clearInterval(paint));
      const id = ctx.later(() => { clearInterval(paint); end(); }, seconds * 1000);
      return { stop() { clearTimeout(id); clearInterval(paint); return left(); } };
    },
    done(score, text) {
      if (over) return;
      stop();
      onDone(Math.round(Math.min(100, Math.max(0, score))), text, Math.round(performance.now() - t0));
    },
  };
  // Un colpetto per ogni tasto, tranne dove il gioco ha già i suoi suoni.
  ctx.on(el, 'pointerdown', (e) => { if (e.target.closest('button:not(:disabled)') && !e.target.closest('.simon, .react')) sfx('tap'); });
  game.play(ctx);
  return stop;
}

const box = document.querySelector('#game');

const time = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`; };
async function showRecords(spot, records) {
  if (!spot) return;
  try {
    const { top, mine } = await records.load();
    const row = (r, place) => `<li class="${mine && r.uid === mine.uid ? 'me' : ''}"><span class="n">${place}</span><span class="who">${esc(r.name)}<small>${time(r.ms)}</small></span><span class="pts">${Number(r.score)}</span></li>`;
    spot.innerHTML = `<h3>I migliori di sempre</h3>${top.length ? `<ol class="rank">${top.map((r, i) => row(r, i + 1)).join('')}${mine && mine.place > top.length ? row(mine, mine.place) : ''}</ol>` : '<p class="small">Ancora nessun risultato: il primo posto è libero.</p>'}`;
  } catch (err) {
    console.error(err);
    spot.innerHTML = '<p class="small">Non riesco a caricare la classifica di sempre. Riprova tra poco.</p>';
  }
}

/**
 * official: { seed, start(), finish(score, ms) } oppure null se il tentativo della sfida non c'è più.
 * records: { load(), save(score, ms) }, la classifica di sempre del gioco.
 */
export function openGame(game, theme, official, records) {
  const title = nameFor(game, theme);
  box.style.setProperty('--box', colorFor(game));
  let stop = null, live = false;
  const shell = (body, exit) => {
    box.innerHTML = `<div class="playhead"><h2>${title}</h2><span class="row">${toggles()}<button class="link" id="esci">${exit}</button></span></div>${body}`;
    box.querySelector('#esci').onclick = leave;
  };
  const close = () => { stop?.(); stop = null; live = false; box.close(); box.innerHTML = ''; };
  const leave = () => {
    if (!live) return close();
    const head = box.querySelector('.playhead');
    if (head.querySelector('#resa')) return;
    head.innerHTML = '<b>Se esci ora prendi 0 punti.</b><span class="row"><button class="soft" id="resta" style="color:var(--ink)">Continua</button><button class="link" id="resa">Esci</button></span>';
    head.querySelector('#resta').onclick = () => { head.innerHTML = `<h2>${title}</h2><span class="row">${toggles()}<button class="link" id="esci">Esci</button></span>`; head.querySelector('#esci').onclick = leave; };
    head.querySelector('#resa').onclick = close; // il tentativo aperto resta a zero
  };
  box.oncancel = (e) => { e.preventDefault(); leave(); };

  const intro = () => {
    shell(`<div class="cover ${art(`gioco-${game.id}`) ? 'full' : ''}">${art(`gioco-${game.id}`) ? `<img src="${art(`gioco-${game.id}`)}" alt="">` : icon(game.icon)}</div><div class="pane"><p class="rules">${game.rules}</p>
      ${official ? '<p><b>Hai un solo tentativo per la sfida.</b></p>' : ''}
      <div class="row">${official ? '<button class="main" id="vero">Gioca per la sfida</button>' : ''}<button class="soft" id="prova">Partita libera</button></div><p class="small">Le partite libere sono sempre diverse e non cambiano la sfida. Il tuo risultato migliore entra però nella classifica di sempre, aperta a tutti.</p><p class="error" role="alert"></p><section class="best"></section></div>`, 'Chiudi');
    showRecords(box.querySelector('.best'), records);
    box.querySelector('#prova').onclick = () => run(false);
    if (official) box.querySelector('#vero').onclick = async (e) => {
      e.target.disabled = true;
      try { await official.start(); run(true); } catch (err) {
        e.target.disabled = false;
        box.querySelector('.error').textContent = 'Il tentativo non è partito. Controlla la connessione e riprova.'; console.error(err);
      }
    };
  };
  const run = (forReal) => {
    live = forReal;
    shell('<div class="time"></div><div class="field"></div>', 'Esci');
    const field = box.querySelector('.field');
    let left = 3, timer;
    const tick = () => {
      if (left === 0) { sfx('go'); field.innerHTML = ''; return begin(); }
      sfx('count'); field.innerHTML = `<p class="ready" role="status">${left}</p>`; left--;
      timer = setTimeout(tick, 480);
    };
    stop = () => clearTimeout(timer);
    const begin = () => { stop = mount(game, {
      el: box.querySelector('.field'), bar: box.querySelector('.time'), theme,
      seed: forReal ? `${official.seed}:${game.id}` : randomCode(12),
      onDone: (score, text, ms) => { stop = null; live = false; result(forReal, score, text, ms); },
    }); };
    tick();
  };
  const result = async (forReal, score, text, ms) => {
    shell(`<div class="pane end"><div class="stars" aria-hidden="true">${[40, 70, 90].map((n) => `<span class="${score >= n ? 'won' : ''}">${icon('stella')}</span>`).join('')}</div><p class="score" aria-label="${score} punti">0</p><p class="count">${text}</p><p class="count" id="record" role="status"></p><p class="count small" id="stato">${forReal ? 'Salvo il punteggio...' : 'Partita libera: la sfida non cambia.'}</p>
      <div class="row" style="justify-content:center">${forReal ? '' : '<button class="soft" id="ancora">Rigioca</button>'}${!forReal && official ? '<button class="main" id="ora">Gioca per la sfida</button>' : ''}<button class="${forReal ? 'main' : 'soft'}" id="fine">Torna alla sfida</button></div><section class="best"></section></div>`, 'Chiudi');
    countUp(box.querySelector('.score'), 0, score);
    const mood = score >= 70 ? 'win' : score >= 40 ? 'good' : 'meh';
    setTimeout(() => { if (!box.open) return; sfx(mood); if (score >= 70) party(score >= 90); }, calm() ? 0 : 650);
    const spot = box.querySelector('.best'), note = box.querySelector('#record');
    records.save(score, ms).then((isNew) => { if (isNew) { note.textContent = 'Nuovo record personale!'; pop(note, 1.3); if (score >= 40) sfx('record'); } })
      .catch((err) => { console.error(err); note.textContent = 'Il record non è stato salvato.'; })
      .finally(() => { if (spot.isConnected) showRecords(spot, records); });
    box.querySelector('#fine').onclick = close;
    if (!forReal) {
      box.querySelector('#ancora').onclick = () => run(false);
      if (official) box.querySelector('#ora').onclick = intro;
      return;
    }
    const state = box.querySelector('#stato');
    const save = async () => {
      try { await official.finish(score, ms); state.textContent = `Hai preso ${score} punti su 100.`; } catch (err) {
        console.error(err);
        state.innerHTML = 'Il punteggio non è stato salvato. <button class="link">Riprova</button>';
        state.querySelector('button').onclick = save;
      }
    };
    save();
  };
  intro();
  if (!box.open) { box.showModal(); sfx('open'); }
}
