# Testa a testa

Webapp di sfide a minigiochi con classifica. Una sfida ha: giochi scelti, apertura tutti insieme o uno al giorno (`daily`, date in `opens`), scadenza facoltativa (`deadline: 0` = nessuna), tema (`natale` o `neutro`) e scambio di regali facoltativo (`swap`). Secret Santa e calendario dell'Avvento sono solo combinazioni di queste opzioni. Interfaccia e commenti in italiano.

## Struttura
- `docs/js/core.js`: regole pure (caso con seme, classifica, turni di scelta). Ogni modifica va coperta in `test/core.test.mjs`.
- `docs/js/store.js`: sceglie tra `store-demo.js` (browser, giocatori finti) e `store-firebase.js` (Google + Firestore). I due file espongono gli stessi metodi: cambiali insieme.
- `docs/js/play.js`: cornice dei giochi (timer, tentativo unico, risultato). `docs/js/games/`: i 29 giochi (il massimo per sfida è 30, come nelle regole di Firestore).
- Classifica di sempre per gioco: `records/{gioco}/scores/{uid}` (nome accorciato, solo il risultato migliore, sia da partite libere sia dalla sfida).
- `docs/js/fx.js`: suoni, coriandoli, scosse, interruttori suono/effetti. I giochi reagiscono con `ctx.good`, `ctx.bad`, `ctx.sound`; quelli su canvas con `fx` restituito da `stage()`. `docs/js/scene.js`: fondali e particelle.
- `docs/js/art.js`: immagini personalizzate, un nome per ogni posto. Elenco e prompt in `GRAFICHE.md`.
- `docs/js/app.js`: schermate. `firestore.rules`: permessi, con test in `test/rules.test.mjs`.

## Vincoli
- Nessuna build e nessun framework: moduli ES serviti da `docs/`.
- Un tentativo ufficiale per gioco, da 0 a 100 punti. Il seme dell'evento rende la partita uguale per tutti.
- Nessuno può ricevere il proprio regalo: la regola del penultimo sta sia in `core.js` sia in `firestore.rules`.
- I testi scritti dagli utenti passano sempre da `esc()` prima di finire nell'HTML.

- Gli effetti sono solo visivi: non cambiano mai fisica, punteggi o tempi. Devono spegnersi con l'interruttore e con la preferenza di sistema "riduci movimento".
- Movimento dell'interfaccia sotto i 300 ms, tranne finestre e festeggiamenti.

## Stato al 24 dicembre 2026
- Provato: test di `core`, flusso completo in modalità prova su desktop e telefono (browser automatico).
- Firebase: progetto `testa-a-testa-2fc9a` (piano Spark), Firestore a europe-west8, regole pubblicate dalla console (compilate senza errori) e app web registrata.
- Accesso Google, creazione della sfida e salvataggio dei punti: funzionano con un account vero.
- DA PROVARE: due account nella stessa sfida, scambio dei regali su Firebase, test di `firestore.rules` con l'emulatore.
- `?prova` nell'indirizzo forza la modalità prova.

## Prossimi passi
1. `npm install`, `npm test`, `npm run test:rules` (serve Java) e correggere ciò che emerge.
2. Collegare il progetto Firebase dell'utente (README) e provare con due account Google.
3. Pubblicare le regole con `npx firebase deploy --only firestore:rules` e il sito con GitHub Pages (ramo `main`, cartella `/docs`).
4. Più avanti, non ora: sfide 1 contro 1 e multigiocatore in tempo reale.
5. Dopo: punteggi verificati lato server, se serve (richiede il piano Blaze).
