import { openStore } from './store.js';
import { ranking, pickState, openings, isOver, esc } from './core.js';
import { GAMES, gameById, nameFor, colorFor } from './games/index.js';
import { icon } from './icons.js';
import { openGame } from './play.js';
import { NAME } from './brand.js';
import { art } from './art.js';
import { sfx, party, flip, change, snowIn, toggles } from './fx.js';

document.title = NAME;
const app = document.querySelector('#app'), sheet = document.querySelector('#sheet'), toastEl = document.querySelector('#toast');
const when = (ms) => new Date(ms).toLocaleString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const dayOf = (ms) => new Date(ms).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
const look = (theme) => { document.body.dataset.look = theme ?? 'natale'; };
const localInput = (ms) => { const d = new Date(ms); return new Date(ms - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const codeFrom = (text) => (text.includes('#') ? text.split('#').pop() : text).trim().toUpperCase();

/* Pezzi di scena condivisi */
const lights = () => `<div class="lights" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;
const ridge = '<svg class="ridge" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 44C150 4 300 10 470 34s300 34 450 8 200-24 280-8v36H0z"/></svg>';
const face = (p) => { let h = 0; for (const c of p.uid) h = (h * 31 + c.charCodeAt(0)) % 360; return `<span class="face" style="--h:${h}" aria-hidden="true">${esc([...p.name][0] ?? '?').toUpperCase()}</span>`; };
const bow = '<svg class="bow" viewBox="0 0 60 26" aria-hidden="true"><path d="M30 22C14 26 2 20 5 9 8-2 24 4 30 18 36 4 52-2 55 9c3 11-9 17-25 13z" fill="var(--ribbon)" stroke="rgba(74,10,31,.28)" stroke-width="2"/><circle cx="30" cy="19" r="6" fill="var(--ribbon)" stroke="rgba(74,10,31,.28)" stroke-width="2"/></svg>';
const parcel = (o) => `<button class="parcel ${o.state ?? ''} ${o.cover ? 'art' : ''}" style="--box:${o.color};--i:${o.i}" ${o.attrs}>${o.cover ? `<img class="cover-art" src="${o.cover}" alt="">` : ''}<span class="lid">${bow}</span>${o.cover ? '' : icon(o.icon)}<span class="tag"><b>${o.title}</b><span>${o.note}</span></span></button>`;

const setUrl = (url) => { try { history.replaceState(null, '', url); } catch { /* anteprime che bloccano l'indirizzo */ } };

let store, user, snap = null, code = null, unwatch = null, visit = 0, toastTimer;
const toast = (t) => { toastEl.textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.textContent = ''; }, 4500); };
const attempt = async (fn, text = 'Non ha funzionato. Controlla la connessione e riprova.') => {
  try { return await fn(); } catch (err) { console.error(err); toast(text); return undefined; }
};
const notice = () => (store.demo ? '<div class="notice"><div class="wrap">Versione di prova: gli altri giocatori sono finti e i dati restano in questo browser.</div></div>' : '');

function tree() {
  const colors = ['#ffcf33', '#0f8b8d', '#fff', '#7b3fa0', '#ff8fa6', '#2459a6'];
  let n = 0, out = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) {
    const w = 92, h = 72, x = 230 - ((r + 1) * w) / 2 + c * w, y = 66 + r * h, color = colors[(n * 5 + r) % 6];
    const band = color === '#ffcf33' ? '#d0103a' : color === '#fff' ? '#d0103a' : '#ffcf33';
    n++;
    out += `<g transform="translate(${x} ${y})"><g class="drop" style="--i:${n}"><rect width="${w - 4}" height="${h - 3}" rx="3" fill="${color}"/><rect x="38" width="12" height="${h - 3}" fill="${band}"/><path d="M0 0h${w - 4}v12H0z" fill="#fff" opacity=".16"/><path d="M${w - 16} 0h12v${h - 3}h-12z" fill="#2a0616" opacity=".14"/><circle cx="44" cy="35" r="19" fill="#fff" stroke="${band}" stroke-width="4"/><text x="44" y="43" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="22" fill="#4a0a1f">${n}</text></g></g>`;
  }
  if (art('copertina')) return `<img class="tree" src="${art('copertina')}" alt="">`;
  return `<svg class="tree" viewBox="0 -14 460 368" role="img" aria-label="Un albero fatto di pacchi numerati da 1 a 10">${out}<path class="star" d="M230 4l14 28 31 4-23 22 6 31-28-15-28 15 6-31-23-22 31-4z" fill="#fff" transform="translate(0 -16)"/></svg>`;
}

/* ---------- Home ---------- */
async function home() {
  look();
  const my = ++visit;
  const events = user ? (await attempt(() => store.listEvents())) || [] : [];
  if (my !== visit) return;
  change(() => { app.classList.add('fresh'); app.innerHTML = `<header class="hero">${lights()}<div class="switches">${toggles()}</div><div class="wrap"><div class="copy"><h1>${NAME}</h1>
    <p>Crea la tua sfida a minigiochi, invita chi vuoi e guarda chi arriva in cima. Per una serata, un calendario dell'Avvento o un Secret Santa in cui chi vince sceglie per primo.</p>
    ${user ? '<button class="main" data-do="new">Crea una sfida</button>' : '<button class="main" data-do="login">Entra con Google</button>'}</div>${tree()}</div>${ridge}</header>${notice()}
    <div class="wrap home"><section>${user ? `<h2>Le tue sfide</h2>
      ${events.length ? `<ul class="events">${events.map((e) => `<li><button data-do="open" data-code="${esc(e.code)}">${icon('regalo')}<span>${esc(e.name)}</span></button></li>`).join('')}</ul>` : '<p class="gap">Non partecipi ancora a nessuna sfida. Creane una o entra con un codice.</p>'}
      <form class="join" id="join"><input id="codice" aria-label="Codice o link della sfida" placeholder="Codice o link" autocomplete="off"><button class="main">Entra</button></form>
      ${store.demo ? '' : `<p class="gap"></p><p class="small">Sei ${esc(user.name)}. <button class="link" data-do="logout">Esci</button></p>`}` : '<h2>Hai ricevuto un invito?</h2><p>Entra con Google e ti ritrovi subito nella sfida.</p>'}</section>
      <section><h2>Come funziona</h2><ol class="how"><li>Scegli i minigiochi e manda il link a chi vuoi.</li><li>Decidi se aprirli tutti insieme o uno al giorno, con o senza una data di fine.</li><li>Ognuno ha un solo tentativo valido per gioco. Le partite libere non cambiano la sfida, ma valgono per la classifica di sempre di quel gioco.</li><li>La classifica decide chi vince. Se fate uno scambio di regali, decide anche chi sceglie prima.</li></ol></section></div>`; snowIn(app.querySelector('header')); });
}

/* ---------- Sfida ---------- */
const period = (e) => [
  e.start > Date.now() ? `Si comincia ${when(e.start)}.` : '',
  e.daily ? 'Si apre un gioco al giorno.' : '',
  e.deadline ? `Si gioca fino a ${when(e.deadline)}.` : 'Nessuna scadenza.',
  e.swap && e.budget ? `Regali fino a ${esc(e.budget)}.` : '',
].filter(Boolean).join(' ');
const stateKey = () => snap && `${isOver(snap.event)}${snap.event.games.filter((g) => snap.event.opens[g] <= Date.now()).length}`;
async function openEvent(next) {
  const my = ++visit;
  unwatch?.(); unwatch = null; snap = null; code = next;
  const seen = await attempt(() => store.peek(code));
  if (my !== visit) return;
  if (!seen) { toast('Non trovo nessuna sfida con questo codice.'); return go(null); }
  if (location.hash.slice(1) !== code) setUrl(`#${code}`);
  look(seen.event.theme);
  if (!seen.member) {
    change(() => { app.innerHTML = `<header class="top">${lights()}<div class="wrap"><button class="link" data-do="home">Tutte le sfide</button><h1>${esc(seen.event.name)}</h1></div>${ridge}</header>
      <div class="wrap" style="padding-block:36px">${!isOver(seen.event) ? `<p class="gap">${seen.event.games.length} minigiochi. ${period(seen.event)}</p><button class="main" data-do="join" data-name="${esc(seen.event.name)}">Partecipa</button>` : '<p>La sfida è finita: non ci si può più iscrivere.</p>'}</div>`; snowIn(app.querySelector('header')); });
    return;
  }
  unwatch = store.watch(code, (s) => { const first = !snap; snap = s; if (first) { app.classList.add('fresh'); change(draw); setTimeout(() => app.classList.remove('fresh'), 1200); } else flip(app, '.rank li', draw); cheer(first); }, (err) => { console.error(err); toast('Ho perso il collegamento con la sfida. Ricarica la pagina.'); });
}

/** I momenti da festeggiare, una volta sola: tocca a te, tutti i regali presi, sfida finita. */
let moment = '';
function cheer(first) {
  const { event } = snap, s = event.phase === 'pick' ? pickState(event.order, event.picks) : null;
  const now = `${event.code}:${s ? s.turn ?? 'fine' : isOver(event) && !event.swap ? 'finale' : ''}`;
  if (now === moment) return;
  moment = now;
  if (s && s.turn === user.uid) { sfx('win'); if (!first) party(); } else if ((s && !s.turn) || now.endsWith('finale')) { if (!first) sfx('record'); party(true); }
}

function draw() {
  if (!snap) return;
  if (app.contains(document.activeElement) && document.activeElement.matches('input')) {
    document.activeElement.addEventListener('blur', () => setTimeout(draw, 200), { once: true });
    if (app.querySelector('.event')) return; // non cancella quello che stai scrivendo
  }
  const { event, players, attempts, gifts } = snap;
  look(event.theme); app.dataset.state = stateKey();
  const owner = event.owner === user.uid;
  const rank = ranking(players, attempts, event.games);
  const nameOf = (uid) => players.find((p) => p.uid === uid)?.name ?? 'Qualcuno';
  const head = `<header class="top">${lights()}<div class="wrap"><div class="bar"><button class="link" data-do="home">Tutte le sfide</button><span class="row">${toggles()}${owner ? '<button class="soft" data-do="options">Opzioni</button>' : ''}</span></div>
    <h1>${esc(event.name)}</h1><p class="gap">${event.phase === 'play' ? period(event) : 'I giochi sono chiusi.'}</p>
    <div class="row"><span class="code">${esc(event.code)}</span><button class="soft" data-do="copy">Copia il link d'invito</button></div></div>${ridge}</header>${notice()}`;
  app.innerHTML = head + (event.phase === 'pick' ? picking() : playing());
  snowIn(app.querySelector('header'));

  function playing() {
    const closed = isOver(event), final = closed && !event.swap, best = rank[0]?.points;
    const winner = rank[0];
    const mine = attempts.filter((a) => a.uid === user.uid);
    const gift = gifts.find((g) => g.uid === user.uid);
    return `<div class="wrap event"><section>${final ? `<div class="podium"><p class="turnline">${best ? (winner.uid === user.uid ? 'Hai vinto' : `Vince ${esc(winner.name)}`) : 'Nessuno ha fatto punti'}</p><p>La classifica è definitiva. I giochi restano aperti per le partite libere.</p>${steps(rank)}</div>` : ''}<h2>${closed ? (final ? 'I giochi' : 'Tempo scaduto') : 'Apri un pacco e gioca'}</h2>${closed ? '' : progress(mine.filter((a) => event.games.includes(a.game)).length, event.games.length)}${closed && !final ? `<p class="gap">I punteggi non cambiano più. Manca solo che ${owner ? 'tu apra' : 'chi organizza apra'} la scelta dei regali.</p>` : ''}
      <div class="parcels">${event.games.map(gameById).filter(Boolean).sort((a, b) => event.opens[a.id] - event.opens[b.id]).map((g, i) => {
        const title = nameFor(g, event.theme), locked = event.opens[g.id] > Date.now() && event.phase === 'play';
        if (locked) return parcel({ i, color: colorFor(g), state: 'off', attrs: 'disabled', icon: 'lucchetto', title: 'Da scoprire', note: `Si apre il ${dayOf(event.opens[g.id])}` });
        const a = mine.find((x) => x.game === g.id);
        return parcel({ i, color: colorFor(g), state: a ? 'done' : '', cover: art(`gioco-${g.id}`), attrs: `data-do="play" data-game="${g.id}"`, icon: g.icon, title, note: a ? (a.status === 'done' ? `${a.score} punti` : 'Non finito, 0 punti') : g.kind });
      }).join('')}</div>${owner && event.phase === 'play' ? `<p class="gap"></p><button class="main" data-do="close">${event.swap ? 'Chiudi i giochi e passa ai regali' : 'Chiudi la sfida'}</button>` : ''}</section>
      <aside><section><h2>${final ? 'Classifica finale' : 'Classifica'}</h2>${table(rank, (p) => `${p.played} ${p.played === 1 ? 'gioco' : 'giochi'}`)}</section>
      ${event.swap ? `<section class="gift"><h2>Il tuo regalo</h2><form id="gift"><label for="indizio">Un indizio, senza svelarlo</label><input id="indizio" maxlength="120" value="${esc(gift?.clue)}" placeholder="Per esempio: ne vorrai un altro"><button class="main">${gift ? 'Aggiorna l\'indizio' : 'Porto un regalo'}</button></form>
      <p class="small" style="margin-top:8px">${gift ? 'Il tuo regalo è in lista.' : 'Solo chi porta un regalo partecipa alla scelta finale.'}</p></section>` : ''}</aside></div>`;
  }
  function picking() {
    const s = pickState(event.order, event.picks);
    const mineNow = s.turn === user.uid, canPick = mineNow || (owner && s.turn);
    const wonBy = Object.fromEntries(Object.entries(event.picks).map(([who, g]) => [g, who]));
    const shelf = [...event.order].sort();
    return `<div class="wrap event"><section><p class="turnline" role="status">${!s.turn ? 'Tutti i regali hanno trovato casa' : mineNow ? 'Tocca a te: scegli un pacco' : `Sceglie ${esc(nameOf(s.turn))}`}</p>
      <p class="gap">${!s.turn ? 'Ora si può scoprire chi li ha portati.' : mineNow && s.allowed.length === 1 && s.left.length > 1 ? 'Resta un solo pacco per te: l\'altro è il tuo, oppure lascerebbe l\'ultimo con il proprio.' : owner && !mineNow ? 'Se non è collegato, puoi scegliere tu al posto suo.' : 'Hai solo gli indizi: la sorpresa è a chi lo porta.'}</p>
      <div class="parcels">${shelf.map((g, i) => {
        const clue = gifts.find((x) => x.uid === g)?.clue || 'Nessun indizio';
        const who = wonBy[g], ok = canPick && s.allowed.includes(g);
        return parcel({ i, color: colorFor(GAMES[i % GAMES.length]), state: who ? 'done' : ok ? 'ready' : 'off', attrs: `${ok ? `data-do="pick" data-gift="${esc(g)}"` : 'disabled'} aria-label="Pacco ${i + 1}: ${esc(clue)}"`, icon: 'regalo', title: esc(clue), note: who ? `Preso da ${esc(nameOf(who))}${!s.turn ? `, portato da ${esc(nameOf(g))}` : ''}` : g === user.uid ? 'È il tuo' : `Pacco ${i + 1}` });
      }).join('')}</div></section>
      <aside><section><h2>Ordine di scelta</h2>${table(event.order.map((uid) => rank.find((p) => p.uid === uid) || { uid, name: nameOf(uid), points: 0 }), (p) => (event.picks[p.uid] ? 'Ha scelto' : p.uid === s.turn ? 'Sta scegliendo' : 'In attesa'), s.turn)}</section></aside></div>`;
  }
  function table(list, note, turn) {
    const max = Math.max(1, ...list.map((p) => p.points));
    return `<ol class="rank">${list.map((p, i) => `<li data-uid="${esc(p.uid)}" data-points="${p.points}" style="--k:${p.points / max}" class="${p.uid === user.uid ? 'me' : ''} ${p.uid === turn ? 'turn' : ''} ${i < 3 && p.points ? `m${i + 1}` : ''}"><span class="n">${i + 1}</span>${face(p)}<span class="who">${esc(p.name)}<small>${note(p)}</small></span><span class="pts">${p.points}</span></li>`).join('')}</ol>`;
  }
}

const progress = (n, all) => `<div class="progress" role="img" aria-label="${n} giochi su ${all}"><span style="--k:${all ? n / all : 0}"></span><b>${n === all ? 'Li hai giocati tutti' : `${n} su ${all}`}</b></div>`;
const steps = (rank) => `<ol class="steps3" aria-hidden="true">${[1, 0, 2].filter((i) => rank[i]?.points).map((i) => `<li class="s${i + 1}">${face(rank[i])}<b>${esc(rank[i].name.split(' ')[0])}</b><span>${rank[i].points}</span></li>`).join('')}</ol>`;

/* ---------- Creazione e opzioni ---------- */
function form(event) {
  const chosen = event?.games ?? GAMES.slice(0, 8).map((g) => g.id);
  const done = event ? snap.attempts : [];
  const broken = done.filter((a) => a.status === 'started');
  const nameOf = (uid) => snap.players.find((p) => p.uid === uid)?.name ?? 'Qualcuno';
  const locked = !!event && event.phase !== 'play', theme = event?.theme ?? 'natale';
  const fresh = Math.floor(Date.now() / 60000) * 60000;
  sheet.innerHTML = `<form id="settings"><h2>${event ? 'Opzioni della sfida' : 'Crea una sfida'}</h2>
    <label>Nome<input id="nome" maxlength="80" required value="${esc(event?.name)}" placeholder="Per esempio: Torneo dell'ufficio"></label>
    ${locked ? '' : `<fieldset><legend>Come si aprono i giochi</legend><div class="choice">
      <label><input type="radio" name="ritmo" value="tutti" ${event?.daily ? '' : 'checked'}><span>Tutti insieme<small>Per un torneo o una serata</small></span></label>
      <label><input type="radio" name="ritmo" value="giorno" ${event?.daily ? 'checked' : ''}><span>Uno al giorno<small>Come un calendario dell'Avvento</small></span></label></div></fieldset>
    <div class="two"><label>Si comincia<input id="inizio" type="datetime-local" required value="${localInput(event?.start ?? fresh)}"></label>
    <label>Si finisce, se vuoi<input id="scadenza" type="datetime-local" value="${event?.deadline ? localInput(event.deadline) : ''}"></label></div>
    <label class="tick"><input type="checkbox" id="scambio" ${event?.swap ? 'checked' : ''}><span>Alla fine ci si scambia i regali<small>Ognuno ne porta uno e si sceglie in ordine di classifica</small></span></label>
    <label id="spesabox" ${event?.swap ? '' : 'hidden'}>Spesa massima per regalo<input id="spesa" maxlength="40" value="${esc(event?.budget)}" placeholder="Per esempio: 15 euro"></label>`}
    <fieldset><legend>Tema</legend><div class="choice"><label><input type="radio" name="tema" value="natale" ${theme === 'natale' ? 'checked' : ''}><span>Natale</span></label><label><input type="radio" name="tema" value="neutro" ${theme === 'neutro' ? 'checked' : ''} ><span>Tutto l'anno</span></label></div>${event ? '<p class="small" style="margin-top:8px">A sfida iniziata cambiano colori e nomi, ma anche le domande di chi non ha ancora giocato.</p>' : ''}</fieldset>
    ${locked ? '' : `<fieldset><legend>Minigiochi</legend><div class="row" style="margin-bottom:8px"><button type="button" class="soft" data-do="all">Tutti</button><button type="button" class="soft" data-do="none">Nessuno</button><button type="button" class="soft" data-do="random">Otto a caso</button></div>
      <div class="checks">${GAMES.map((g) => `<label><input type="checkbox" name="g" value="${g.id}" ${chosen.includes(g.id) ? 'checked' : ''}><span>${nameFor(g, theme)}<small>${g.kind}</small></span></label>`).join('')}</div>
      ${event ? '<p class="small" style="margin-top:8px">Se togli un gioco, i suoi punti escono dalla classifica. Se lo rimetti, tornano.</p>' : ''}</fieldset>`}
    ${broken.length && !locked ? `<fieldset><legend>Partite interrotte</legend><ul class="people">${broken.map((a) => `<li>${esc(nameOf(a.uid))}, ${gameById(a.game) ? nameFor(gameById(a.game), theme) : ''}<button type="button" class="link" data-do="reset" data-uid="${esc(a.uid)}" data-game="${esc(a.game)}">Ridai il tentativo</button></li>`).join('')}</ul></fieldset>` : ''}
    ${event && !store.demo && !locked && snap.players.length > 1 ? `<fieldset><legend>Partecipanti</legend><ul class="people">${snap.players.filter((p) => p.uid !== user.uid).map((p) => `<li>${esc(p.name)}<button type="button" class="link" data-do="kick" data-uid="${esc(p.uid)}">Rimuovi</button></li>`).join('')}</ul></fieldset>` : ''}
    ${locked && !Object.keys(event.picks).length ? '<button type="button" class="soft" data-do="reopen">Riapri i giochi</button>' : ''}
    <p class="error" role="alert"></p>
    <div class="row"><button class="main">${event ? 'Salva le opzioni' : 'Crea la sfida'}</button><button type="button" class="link" data-do="shut">Annulla</button></div></form>`;
  sheet.querySelector('#scambio')?.addEventListener('change', (e) => { sheet.querySelector('#spesabox').hidden = !e.target.checked; });
  sheet.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const val = (id) => sheet.querySelector(id).value.trim(), error = sheet.querySelector('.error');
    const games = locked ? event.games : [...sheet.querySelectorAll('[name=g]:checked')].map((i) => i.value);
    if (!val('#nome')) { error.textContent = 'Dai un nome alla sfida.'; return; }
    if (!games.length) { error.textContent = 'Scegli almeno un minigioco.'; return; }
    const d = { name: val('#nome'), theme: sheet.querySelector('[name=tema]:checked').value };
    if (!locked) {
      const same = event && val('#inizio') === localInput(event.start); // il campo non mostra i secondi
      const start = same ? event.start : new Date(val('#inizio')).getTime();
      const deadline = val('#scadenza') ? new Date(val('#scadenza')).getTime() : 0;
      const daily = sheet.querySelector('[value=giorno]').checked, swap = sheet.querySelector('#scambio').checked;
      const opens = openings(games, { start, daily }, event);
      const last = Math.max(...games.map((g) => opens[g]));
      if (deadline && deadline <= last) { error.textContent = daily ? `L'ultimo gioco si apre ${when(last)}: scegli una fine successiva o togli qualche gioco.` : 'La fine deve venire dopo l\'inizio.'; return; }
      if (!event && deadline && deadline <= Date.now()) { error.textContent = 'La data di fine è già passata: scegline una futura.'; return; }
      Object.assign(d, { games, start, deadline, daily, swap, opens, budget: swap ? val('#spesa') : '' });
    }
    const button = e.submitter; if (button) button.disabled = true;
    try {
      if (event) await store.updateEvent(event.code, d); else go(await store.createEvent(d));
      sheet.close(); toast(event ? 'Opzioni salvate.' : 'Sfida creata. Ora manda il link agli altri.');
    } catch (err) { console.error(err); error.textContent = 'Non salvato. Controlla la connessione e riprova.'; if (button) button.disabled = false; }
  };
  if (!sheet.open) sheet.showModal();
}

function ask(title, text, action, run) {
  sheet.innerHTML = `<div class="pane"><h2>${title}</h2><p>${text}</p><div class="row"><button class="main" id="si">${action}</button><button class="link" data-do="shut">Annulla</button></div></div>`;
  sheet.querySelector('#si').onclick = async (e) => { e.target.disabled = true; await attempt(run); sheet.close(); };
  if (!sheet.open) sheet.showModal();
}

const actions = {
  login: () => attempt(() => store.signIn(), 'Accesso non riuscito. Controlla che il browser non blocchi la finestra di Google.'),
  logout: () => attempt(() => store.signOut()),
  home: () => go(null),
  open: (d) => go(d.code),
  new: () => form(),
  options: () => form(snap.event),
  shut: () => sheet.close(),
  all: () => sheet.querySelectorAll('[name=g]').forEach((i) => { i.checked = true; }),
  none: () => sheet.querySelectorAll('[name=g]').forEach((i) => { i.checked = false; }),
  random: () => {
    const picked = [...GAMES].map((g) => [Math.random(), g.id]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1]);
    sheet.querySelectorAll('[name=g]').forEach((i) => { i.checked = picked.includes(i.value); });
  },
  join: async (d) => { if (await attempt(async () => { await store.join(code, d.name); return true; })) openEvent(code); },
  copy: async () => {
    const link = `${location.href.split('#')[0]}#${code}`;
    try { await navigator.clipboard.writeText(link); toast('Link copiato.'); } catch { toast(`Copia non riuscita. Il codice è ${code}.`); }
  },
  play: ({ game }) => {
    const g = gameById(game), { event, attempts } = snap;
    const played = attempts.some((a) => a.uid === user.uid && a.game === game);
    const at = code;
    openGame(g, event.theme, played || isOver(event) ? null : {
      seed: event.seed,
      start: () => store.startAttempt(at, game),
      finish: (score, ms) => store.finishAttempt(at, game, score, ms),
    }, { load: () => store.records(game), save: (score, ms) => store.saveRecord(game, score, ms) });
  },
  reset: async ({ uid, game }) => { await attempt(() => store.resetAttempt(code, uid, game)); sheet.close(); toast('Tentativo restituito.'); },
  kick: ({ uid }) => ask('Rimuovere il partecipante?', 'Sparisce dalla classifica e dalla scelta dei regali. Con il link può iscriversi di nuovo.', 'Rimuovi', () => store.removePlayer(code, uid)),
  reopen: async () => { await attempt(() => store.updateEvent(code, { phase: 'play', order: [] })); sheet.close(); },
  close: () => {
    const { event, players, attempts, gifts } = snap;
    if (!event.swap) return ask('Chiudere la sfida?', 'La classifica diventa definitiva. Se serve, puoi riaprirla dalle opzioni.', 'Chiudi la sfida', () => store.updateEvent(code, { phase: 'done' }));
    const has = (p) => gifts.some((g) => g.uid === p.uid);
    const without = players.filter((p) => !has(p)).map((p) => esc(p.name));
    if (players.length - without.length < 2) return toast('Servono almeno due persone con un regalo in lista.');
    ask('Chiudere i giochi?', `La classifica diventa definitiva e il primo comincia a scegliere.${without.length ? ` <b>Resta fuori chi non ha un regalo in lista: ${without.join(', ')}.</b>` : ''} Puoi riaprire solo finché nessuno ha scelto.`, 'Chiudi i giochi', () => {
      const order = ranking(players, attempts, event.games).filter(has).map((p) => p.uid);
      return store.updateEvent(code, { phase: 'pick', order, picks: {} });
    });
  },
  pick: ({ gift }) => {
    const { event, gifts, players } = snap, { turn } = pickState(event.order, event.picks);
    const forOther = turn !== user.uid ? ` per ${esc(players.find((p) => p.uid === turn)?.name)}` : '';
    ask(`Prendere questo pacco${forOther}?`, `Indizio: ${esc(gifts.find((g) => g.uid === gift)?.clue || 'nessuno')}. La scelta non si cambia.`, 'Prendi il pacco', () => store.pick(code, turn, gift));
  },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) actions[b.dataset.do]?.(b.dataset); });
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'join') { e.preventDefault(); const c = codeFrom(e.target.querySelector('input').value); if (/^[A-Z0-9]{8}$/.test(c)) go(c); else toast('Il codice ha otto caratteri.'); }
  if (e.target.id === 'gift') {
    e.preventDefault();
    const input = e.target.querySelector('input'), clue = input.value.trim();
    input.blur();
    if (await attempt(async () => { await store.setGift(code, clue); return true; })) toast('Regalo in lista.');
  }
});

/* ---------- Navigazione ---------- */
function go(next) {
  if (next) { if (next !== code || !snap) openEvent(next); return; }
  unwatch?.(); unwatch = null; code = null; snap = null;
  setUrl(location.pathname + location.search);
  home();
}
const route = () => { const c = codeFrom(location.hash.slice(1)); if (user && /^[A-Z0-9]{8}$/.test(c)) go(c); else if (user || !code) home(); };
addEventListener('hashchange', route);
document.addEventListener('pointerdown', (e) => { if (e.target.closest('#app button:not(:disabled), #sheet button')) sfx('tap'); });
setInterval(() => { if (snap && stateKey() !== app.dataset.state) draw(); }, 5000);

try {
  store = await openStore();
  store.onUser((u) => { user = u; unwatch?.(); unwatch = null; snap = null; code = null; route(); });
} catch (err) {
  console.error(err);
  app.innerHTML = '<p class="wait">Il servizio non risponde. Controlla la connessione e ricarica la pagina.</p>';
}
