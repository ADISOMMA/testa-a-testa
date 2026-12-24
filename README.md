# Testa a testa

Sfide a minigiochi con classifica. Chi organizza sceglie i giochi, li apre tutti insieme o uno al giorno, con o senza scadenza, e può chiudere con uno scambio di regali in ordine di classifica.
HTML, CSS e moduli JavaScript senza build. Dati e accesso su Firebase.

## Provarla sul tuo computer

```
npm start
```

Aggiungi `?prova` in fondo all'indirizzo per la versione con giocatori finti, che non tocca Firebase.

## Metterla online

1. Crea un progetto su https://console.firebase.google.com (basta il piano gratuito Spark).
2. Authentication > Metodo di accesso: attiva Google. In Impostazioni > Domini autorizzati aggiungi `localhost` se manca.
3. Firestore Database: crea il database in modalità produzione, in una regione europea.
4. Impostazioni progetto > Le tue app > Web: registra l'app e copia l'oggetto di configurazione in `docs/js/firebase-config.js`, al posto di `null`.
5. Dal terminale:

```
npm install
npm test
npm run test:rules     # serve Java, scarica l'emulatore di Firestore
npx firebase login
npx firebase use --add
npx firebase deploy --only firestore:rules
```

6. Pubblica il sito con GitHub Pages: Settings > Pages > Deploy from a branch, ramo `main`, cartella `/docs`. In Firebase aggiungi il dominio di Pages (per esempio `utente.github.io`) ai domini autorizzati.

In alternativa `npm run deploy` pubblica tutto su Firebase Hosting.

Esegui `test:rules` prima di invitare qualcuno: sono i controlli su chi può leggere e scrivere cosa.

## Limiti noti

- I punteggi li calcola il browser. Le regole impediscono di giocare due volte, di cambiare un punteggio salvato e di scrivere quelli altrui, ma chi sa usare la console può dichiarare 100 al proprio unico tentativo. Per evitarlo servono controlli lato server (Cloud Functions, piano Blaze).
- Anche la classifica di sempre dei singoli giochi si fida del punteggio calcolato dal browser.
- La partita ufficiale è uguale per tutti, così è equa. Chi ha già giocato può però passare le risposte.
- L'interfaccia nasconde chi ha portato ogni regalo fino alla fine, ma il dato è leggibile da un partecipante che ispeziona il database.

- Il repository è pubblico: le risposte di quiz e indovinelli si leggono nel codice.

## Grafica ed effetti

- Immagini da far creare, con i prompt pronti: [GRAFICHE.md](GRAFICHE.md).
- Coriandoli: [canvas-confetti](https://github.com/catdad/canvas-confetti), licenza ISC, copiato in `docs/vendor/`.
- Linee guida seguite: le skill [emil-design-eng](https://github.com/emilkowalski/skills) e [game-feel](https://github.com/gamedev-skills/awesome-gamedev-agent-skills).

## Aggiungere un gioco

Esporta `{ id, name, kind, icon, rules, play(ctx) }` da un file in `docs/js/games/` e aggiungilo alla lista in `index.js`. Il gioco finisce chiamando `ctx.done(punti, testo)` con punti da 0 a 100.
