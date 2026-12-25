// Giochi di testa: quiz, indovinelli, anagrammi, serie, cassaforte, alberello.
import { clamp } from '../core.js';
import { icon } from '../icons.js';

const QUIZ = [
  ['In quale città è nato il panettone, secondo la tradizione?', 'Milano', 'Verona', 'Torino', 'Siena'],
  ['Il pandoro è il dolce tipico di quale città?', 'Verona', 'Milano', 'Napoli', 'Bologna'],
  ['Quale numero fa "la paura" nella smorfia napoletana?', '90', '47', '77', '13'],
  ['Quanti numeri ci sono nel sacchetto della tombola?', '90', '75', '99', '100'],
  ['Chi ha scritto "Canto di Natale"?', 'Charles Dickens', 'Oscar Wilde', 'Mark Twain', 'Jules Verne'],
  ['Come si chiama l\'avaro protagonista di "Canto di Natale"?', 'Ebenezer Scrooge', 'Oliver Twist', 'Jacob Marley', 'Bob Cratchit'],
  ['Chi ha composto le musiche del balletto "Lo schiaccianoci"?', 'Čajkovskij', 'Mozart', 'Verdi', 'Stravinskij'],
  ['In quale lingua è nato il testo originale di "Stille Nacht"?', 'Tedesco', 'Inglese', 'Francese', 'Olandese'],
  ['Quale città regala ogni anno un albero di Natale a Londra?', 'Oslo', 'Stoccolma', 'Helsinki', 'Reykjavik'],
  ['Quante punte ha di norma un cristallo di neve?', 'Sei', 'Cinque', 'Otto', 'Quattro'],
  ['Che giorno arriva la Befana?', '6 gennaio', '1 gennaio', '26 dicembre', '13 dicembre'],
  ['Quale santo si festeggia il 26 dicembre?', 'Santo Stefano', 'San Silvestro', 'San Nicola', 'Santa Lucia'],
  ['Quale santo si festeggia il 31 dicembre?', 'San Silvestro', 'Santo Stefano', 'Sant\'Ambrogio', 'San Biagio'],
  ['Quale santo ha ispirato la figura di Babbo Natale?', 'San Nicola', 'San Martino', 'San Francesco', 'San Valentino'],
  ['Dove allestì il presepe vivente San Francesco nel 1223?', 'Greccio', 'Assisi', 'Gubbio', 'Betlemme'],
  ['Quale via di Napoli è famosa per i presepi?', 'San Gregorio Armeno', 'Via Toledo', 'Spaccanapoli', 'Via Caracciolo'],
  ['Con che cosa si prepara di solito il torrone classico?', 'Miele, albume e mandorle', 'Burro, farina e uova', 'Panna, cacao e nocciole', 'Zucchero, latte e pistacchi'],
  ['Quale legume si mangia a Capodanno come portafortuna?', 'Lenticchie', 'Ceci', 'Fagioli', 'Piselli'],
  ['In Australia, in che stagione cade il Natale?', 'Estate', 'Inverno', 'Autunno', 'Primavera'],
  ['Di che colore sono le bacche dell\'agrifoglio comune?', 'Rosse', 'Bianche', 'Blu', 'Viola'],
  ['Quali doni portano i Re Magi?', 'Oro, incenso e mirra', 'Oro, seta e spezie', 'Argento, incenso e miele', 'Oro, perle e mirra'],
  ['In quale regione della Finlandia si trova Rovaniemi?', 'Lapponia', 'Carelia', 'Åland', 'Ostrobotnia'],
  ['In "Mamma, ho perso l\'aereo", come si chiama il bambino?', 'Kevin', 'Buzz', 'Harry', 'Marvin'],
  ['Quante candele ha la corona dell\'Avvento tradizionale?', 'Quattro', 'Tre', 'Sette', 'Dodici'],
];

const RIDDLES = [
  ['Più è caldo, meno vivo. Ho il naso arancione e non posso soffiarlo.', 'Ha una sciarpa e abita in giardino.', ['pupazzo di neve', 'pupazzo', 'pupazzo neve']],
  ['Cado senza farmi male e copro tutto senza una coperta.', 'I bambini sperano che chiuda le scuole.', ['neve']],
  ['Ho gli aghi ma non cucio, ho le palline ma non gioco.', 'Sta in salotto fino all\'Epifania.', ['albero di natale', 'albero', 'abete', 'pino']],
  ['Più ne togli, più diventa grande.', 'Attento a non caderci dentro.', ['buco', 'buca', 'fossa', 'fosso']],
  ['Ho le città ma non le case, i fiumi ma non l\'acqua.', 'Si piega e poi non si ripiega più.', ['mappa', 'cartina', 'carta geografica', 'cartina geografica']],
  ['Piango mentre lavoro e più lavoro più divento piccola.', 'Una volta illuminava la cena.', ['candela', 'cera']],
  ['È tuo, ma lo usano più gli altri di te.', 'Lo hai scritto sulla carta d\'identità.', ['nome']],
  ['Ha i denti ma non morde.', 'Lo usi davanti allo specchio.', ['pettine']],
  ['Mi rompi appena mi nomini.', 'In biblioteca ci sto benissimo.', ['silenzio']],
  ['Ha un collo ma non ha la testa.', 'A Capodanno fa il botto.', ['bottiglia']],
  ['Salgo e scendo senza muovermi mai.', 'Se è rotto l\'ascensore, tocca a me.', ['scala', 'scale']],
  ['Se mi asciughi, mi bagno.', 'Mi trovi in bagno, appeso.', ['asciugamano', 'telo', 'accappatoio']],
  ['Appena la aggiungi a un pacco, lui è più bello ma non pesa di più. Poi la strappi via.', 'Ne resta sempre il rotolo a metà.', ['carta regalo', 'carta', 'carta da regalo', 'carta da pacchi']],
  ['Entro dal camino e nessuno mi ha invitato, eppure mi aspettano tutti.', 'Latte e biscotti, grazie.', ['babbo natale']],
];

const XMAS = /neve|albero|regalo|natale/;

const QUIZ_NEUTRAL = [
  ['Qual è la capitale dell\'Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['Qual è la capitale del Canada?', 'Ottawa', 'Toronto', 'Montréal', 'Vancouver'],
  ['Chi ha dipinto la "Nascita di Venere"?', 'Botticelli', 'Raffaello', 'Tiziano', 'Caravaggio'],
  ['Chi ha scritto "Il fu Mattia Pascal"?', 'Luigi Pirandello', 'Italo Svevo', 'Giovanni Verga', 'Alberto Moravia'],
  ['Quante corde ha un violino?', 'Quattro', 'Sei', 'Cinque', 'Tre'],
  ['Qual è il pianeta più grande del sistema solare?', 'Giove', 'Saturno', 'Nettuno', 'Urano'],
  ['Qual è il simbolo chimico dell\'oro?', 'Au', 'Ag', 'Or', 'Go'],
  ['In che anno l\'uomo è sbarcato sulla Luna?', '1969', '1965', '1972', '1959'],
  ['Quante ossa ha di norma un adulto?', '206', '186', '226', '256'],
  ['Qual è l\'osso più lungo del corpo umano?', 'Femore', 'Tibia', 'Omero', 'Perone'],
  ['Qual è il lago più grande d\'Italia?', 'Garda', 'Maggiore', 'Como', 'Trasimeno'],
  ['Quale fiume attraversa Firenze?', 'Arno', 'Tevere', 'Po', 'Adige'],
  ['Quanti lati ha un dodecagono?', 'Dodici', 'Dieci', 'Venti', 'Undici'],
  ['Quale di questi numeri è primo?', '97', '91', '87', '51'],
  ['Quanti cuori ha un polpo?', 'Tre', 'Uno', 'Due', 'Otto'],
  ['Qual è l\'oceano più esteso?', 'Pacifico', 'Atlantico', 'Indiano', 'Artico'],
  ['Quanti minuti ci sono in un giorno?', '1440', '1240', '2400', '3600'],
  ['In quale città si trova l\'Alhambra?', 'Granada', 'Siviglia', 'Cordova', 'Toledo'],
  ['Quante caselle ha una scacchiera?', '64', '100', '81', '49'],
  ['Quale gas è più abbondante nell\'aria?', 'Azoto', 'Ossigeno', 'Anidride carbonica', 'Argon'],
];
const WORDS_NEUTRAL = ['bicicletta', 'ombrello', 'biblioteca', 'girasole', 'cioccolato', 'chitarra', 'farfalla', 'montagna', 'orologio', 'aquilone', 'finestra', 'zanzara', 'lampadina', 'ascensore', 'telefono', 'pinguino'];

const WORDS = ['panettone', 'befana', 'presepe', 'ghirlanda', 'pupazzo', 'pandoro', 'zampogna', 'vischio', 'agrifoglio', 'capodanno', 'lenticchie', 'tombola', 'calzino', 'sciarpa', 'nevicata', 'spumante'];

export const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(il|lo|la|i|gli|le|un|uno|una|l) /, '');

function choices(ctx, { rounds, seconds }) {
  let index = 0, total = 0, right = 0;
  const step = () => {
    if (index === rounds.length) return ctx.done(total, `${right} risposte giuste su ${rounds.length}`);
    const { question, answer, options } = rounds[index];
    ctx.el.innerHTML = `<p class="count">Domanda ${index + 1} di ${rounds.length}</p>
      <h3 class="question">${question}</h3>
      <div class="options">${options.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div>`;
    let locked = false;
    const answerWith = (button) => {
      if (locked) return;
      locked = true;
      const left = clock.stop();
      const ok = button && options[button.dataset.i] === answer;
      if (ok) { right++; total += (100 / rounds.length) * (0.6 + 0.4 * left); }
      ctx.el.querySelectorAll('.options button').forEach((b) => {
        b.disabled = true;
        if (options[b.dataset.i] === answer) b.classList.add('ok');
        else if (b === button) b.classList.add('no');
      });
      if (ok) ctx.good(button); else ctx.bad(ctx.el.querySelector('.options'));
      index++;
      ctx.later(step, 1100);
    };
    const clock = ctx.clock(seconds, () => answerWith(null));
    ctx.el.querySelector('.options').onclick = (e) => {
      const b = e.target.closest('button');
      if (b) answerWith(b);
    };
  };
  step();
}

export const quiz = {
  id: 'quiz', name: 'Quiz di Natale', neutral: 'Quiz', kind: 'Cultura', icon: 'stella',
  rules: 'Otto domande, 15 secondi l\'una. Rispondere giusto conta più che rispondere in fretta, ma la velocità aiuta.',
  play(ctx) {
    const rounds = ctx.rng.shuffle(ctx.theme === 'natale' ? QUIZ : QUIZ_NEUTRAL).slice(0, 8)
      .map(([question, ...o]) => ({ question, answer: o[0], options: ctx.rng.shuffle(o) }));
    choices(ctx, { rounds, seconds: 15 });
  },
};

export function makeSeries(rng) {
  const a = rng.int(2, 9), b = rng.int(3, 8);
  const fill = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const all = [
    fill(6, (i) => a + b * i),
    fill(6, (i) => a * 2 ** i),
    fill(6, (i) => (i + a) ** 2),
    fill(6, (i) => a + (i * (i + 1)) / 2),
    fill(6, (i) => (i % 2 ? 40 - 3 * i : a + 2 * i)),
    fill(4, () => 0).reduce((s) => [...s, s.at(-1) + s.at(-2)], [a, a + b]),
    fill(5, () => 0).reduce((s) => [...s, s.at(-1) * 2 + 1], [a]),
    fill(5, () => 0).reduce((s, _, i) => [...s, i % 2 ? s.at(-1) - 2 : s.at(-1) * 2], [a + 1]),
  ];
  return rng.shuffle(all);
}

export const serie = {
  id: 'serie', name: 'Che numero viene dopo', kind: 'Logica', icon: 'numeri',
  rules: 'Sei serie di numeri. Trova la regola e scegli il numero che continua la serie. Hai 25 secondi per ognuna.',
  play(ctx) {
    const rounds = makeSeries(ctx.rng).slice(0, 6).map((s) => {
      const answer = s[5];
      const wrong = new Set();
      while (wrong.size < 3) {
        const n = answer + ctx.rng.pick([-1, 1]) * ctx.rng.int(1, 9);
        if (n !== answer) wrong.add(n);
      }
      return { question: s.slice(0, 5).join('&ensp;') + '&ensp;?', answer, options: ctx.rng.shuffle([answer, ...wrong]) };
    });
    choices(ctx, { rounds, seconds: 25 });
  },
};

export const indovinelli = {
  id: 'indovinelli', name: 'Indovinelli', kind: 'Ingegno', icon: 'fumetto',
  rules: 'Cinque indovinelli e tre tentativi per ognuno. Dopo il primo errore arriva un aiuto, ma vale meno punti. Tempo totale: quattro minuti.',
  play(ctx) {
    const list = ctx.rng.shuffle(ctx.theme === 'natale' ? RIDDLES : RIDDLES.filter((r) => !XMAS.test(r[2][0]))).slice(0, 5);
    let i = 0, tries = 0, total = 0, solved = 0, wait = false;
    const end = () => ctx.done(total, `${solved} indovinelli risolti su 5`);
    ctx.clock(240, end);
    const show = () => {
      if (i === list.length) return end();
      tries = 0; wait = false;
      ctx.el.innerHTML = `<p class="count">Indovinello ${i + 1} di 5</p><h3 class="question">${list[i][0]}</h3>
        <form class="answer"><input id="risposta" autocomplete="off" aria-label="La tua risposta" placeholder="La tua risposta"><button class="main">Rispondi</button></form>
        <p class="feedback" role="status"></p><button class="link" type="button">Passo</button>`;
      const input = ctx.el.querySelector('input'), msg = ctx.el.querySelector('.feedback');
      const next = (text) => { wait = true; msg.textContent = text; i++; ctx.later(show, 1500); };
      input.focus();
      ctx.el.querySelector('.link').onclick = () => wait || next(`Era: ${list[i][2][0]}`);
      ctx.el.querySelector('form').onsubmit = (e) => {
        e.preventDefault();
        if (wait || !normalize(input.value)) return;
        if (list[i][2].includes(normalize(input.value))) {
          total += [20, 13, 7][tries]; solved++;
          ctx.good(msg); return next('Esatto!');
        }
        tries++; ctx.bad(input);
        if (tries === 3) return next(`Era: ${list[i][2][0]}`);
        msg.textContent = `Non è questa. Aiuto: ${list[i][1]}`;
        input.select();
      };
    };
    show();
  },
};

export const anagrammi = {
  id: 'anagrammi', name: 'Lettere nella neve', neutral: 'Lettere mescolate', kind: 'Parole', icon: 'lettere',
  rules: 'Sei parole con le lettere mescolate. Toccale nell\'ordine giusto. Hai due minuti in tutto e puoi saltare una parola.',
  play(ctx) {
    const list = ctx.rng.shuffle(ctx.theme === 'natale' ? WORDS : WORDS_NEUTRAL).slice(0, 6);
    let i = 0, solved = 0;
    const clock = ctx.clock(120, () => ctx.done(solved * 15, `${solved} parole su 6`));
    const show = () => {
      if (i === 6) {
        const left = clock.stop();
        return ctx.done(solved * 15 + (solved === 6 ? 10 * Math.min(1, left * 1.6) : 0), `${solved} parole su 6`);
      }
      const word = list[i];
      let letters = ctx.rng.shuffle([...word]);
      while (letters.join('') === word) letters = ctx.rng.shuffle([...word]);
      const used = [];
      ctx.el.innerHTML = `<p class="count">Parola ${i + 1} di 6</p><div class="slots" aria-live="polite"></div>
        <div class="tiles">${letters.map((l, n) => `<button data-n="${n}">${l.toUpperCase()}</button>`).join('')}</div>
        <div class="row"><button class="soft" data-a="undo">Togli l'ultima</button><button class="soft" data-a="skip">Salta</button></div>`;
      const slots = ctx.el.querySelector('.slots');
      const draw = () => { slots.innerHTML = [...word].map((_, n) => `<span>${used[n] === undefined ? '' : letters[used[n]].toUpperCase()}</span>`).join(''); };
      draw();
      ctx.el.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.a === 'skip') { i++; return show(); }
        if (b.dataset.a === 'undo') {
          const n = used.pop();
          if (n !== undefined) ctx.el.querySelector(`[data-n="${n}"]`).disabled = false;
          return draw();
        }
        if (used.length === word.length) return;
        used.push(+b.dataset.n); b.disabled = true; draw();
        if (used.length < word.length) return;
        if (used.map((n) => letters[n]).join('') === word) {
          solved++; i++; slots.classList.add('ok'); ctx.good(slots); ctx.el.onclick = null;
          ctx.later(show, 500);
        } else {
          slots.classList.add('no'); ctx.bad(slots);
          ctx.later(() => {
            slots.classList.remove('no'); used.length = 0;
            ctx.el.querySelectorAll('.tiles button').forEach((x) => { x.disabled = false; });
            draw();
          }, 450);
        }
      };
    };
    show();
  },
};

/** Mastermind: quanti al posto giusto e quanti giusti ma spostati. */
export function judge(code, guess) {
  const exact = code.filter((c, i) => c === guess[i]).length;
  const common = [...new Set(code)].reduce((s, c) =>
    s + Math.min(code.filter((x) => x === c).length, guess.filter((x) => x === c).length), 0);
  return { exact, moved: common - exact };
}

/** Cinque simboli tutti diversi, scelti fra sette. */
export const SAFE = ['stella', 'albero', 'campana', 'pallina', 'calza', 'candela', 'bastoncino'];
export const makeSafe = (rng) => rng.shuffle(SAFE).slice(0, 5);

export const cassaforte = {
  id: 'cassaforte', name: 'La cassaforte degli elfi', neutral: 'La cassaforte', kind: 'Logica', icon: 'lucchetto',
  rules: 'Trova la combinazione di cinque simboli, tutti diversi, in otto tentativi. A ogni prova sai quanti sono al posto giusto e quanti fanno parte del codice ma vanno spostati. Tocca un simbolo già messo per toglierlo. Hai cinque minuti.',
  play(ctx) {
    const code = makeSafe(ctx.rng);
    const rows = []; let guess = [], best = 0;
    ctx.clock(300, () => ctx.done(best * 5, 'Tempo scaduto'));
    const draw = () => {
      ctx.el.innerHTML = `<div class="guesses">${rows.map((r) => `<div>${r.guess.map((g) => icon(g)).join('')}<p><b>${r.exact}</b> a posto, <b>${r.moved}</b> da spostare</p></div>`).join('') || '<p class="count">Scegli cinque simboli per il primo tentativo.</p>'}</div>
        <div class="slots icons">${[0, 1, 2, 3, 4].map((n) => (guess[n] ? `<button data-s="${guess[n]}" aria-label="Togli ${guess[n]}">${icon(guess[n])}</button>` : '<span></span>')).join('')}</div>
        <div class="tiles icons">${SAFE.map((s) => `<button data-s="${s}" aria-label="${s}" ${guess.includes(s) || guess.length === 5 ? 'disabled' : ''}>${icon(s)}</button>`).join('')}</div>
        <div class="row"><button class="soft" data-a="undo">Togli l'ultimo</button><button class="main" data-a="try" ${guess.length < 5 ? 'disabled' : ''}>Prova (${8 - rows.length} rimasti)</button></div>`;
    };
    ctx.el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const s = b.dataset.s;
      if (s) { if (guess.includes(s)) guess = guess.filter((x) => x !== s); else if (guess.length < 5) guess.push(s); }
      if (b.dataset.a === 'undo') guess.pop();
      if (b.dataset.a === 'try' && guess.length === 5) {
        const r = judge(code, guess);
        rows.push({ guess, ...r }); guess = []; best = Math.max(best, r.exact);
        if (r.exact === 5) ctx.good(ctx.el); else ctx.bad(ctx.el.querySelector('.slots'));
        if (r.exact === 5) return ctx.done([100, 100, 100, 95, 88, 78, 66, 52][rows.length - 1], `Aperta al tentativo ${rows.length}`);
        if (rows.length === 8) return ctx.done(best * 5, 'La cassaforte è rimasta chiusa');
      }
      draw();
    };
    draw();
  },
};

export const press = (lights, n) => lights.map((on, i) => {
  const dx = Math.abs((i % 4) - (n % 4)), dy = Math.abs((i >> 2) - (n >> 2));
  return dx + dy <= 1 ? !on : on;
});

export const alberello = {
  id: 'alberello', name: 'Accendi le luci', kind: 'Rompicapo', icon: 'albero',
  rules: 'Ogni lampadina che tocchi cambia stato insieme a quelle sopra, sotto e ai lati. Accendile tutte. Meno mosse fai, più punti prendi. Hai tre minuti.',
  play(ctx) {
    let lights, moves = 0;
    do {
      lights = Array(16).fill(true);
      ctx.rng.shuffle([...Array(16).keys()]).slice(0, 5).forEach((n) => { lights = press(lights, n); });
    } while (lights.every(Boolean));
    ctx.clock(180, () => ctx.done(lights.filter(Boolean).length, 'Tempo scaduto'));
    const draw = () => {
      ctx.el.innerHTML = `<p class="count">Mosse: ${moves}</p><div class="bulbs">${lights.map((on, i) => `<button data-n="${i}" class="${on ? 'on' : ''}" aria-label="Lampadina ${i + 1}, ${on ? 'accesa' : 'spenta'}"></button>`).join('')}</div>`;
    };
    ctx.el.onclick = (e) => {
      const n = e.target.dataset.n;
      if (n === undefined) return;
      lights = press(lights, +n); moves++; draw();
      ctx.el.querySelector(`[data-n="${n}"]`).focus();
      if (lights.every(Boolean)) { ctx.good(ctx.el.querySelector('.bulbs')); ctx.el.onclick = null; ctx.later(() => ctx.done(clamp(100 - 3 * Math.max(0, moves - 5), 30), `Tutte accese in ${moves} mosse`), 400); }
    };
    draw();
  },
};
