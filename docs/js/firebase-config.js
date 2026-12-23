// Configurazione pubblica dell'app web Firebase: non è un segreto, a proteggere i dati sono le regole in firestore.rules.
// Con null, oppure aprendo il sito con ?prova in fondo all'indirizzo, l'app gira in modalità prova con giocatori finti.
export const firebaseConfig = {
  apiKey: 'AIzaSyA2DhKMox4ssy1toVrreyGPKVQpIafgPeI',
  authDomain: 'testa-a-testa-2fc9a.firebaseapp.com',
  projectId: 'testa-a-testa-2fc9a',
  storageBucket: 'testa-a-testa-2fc9a.firebasestorage.app',
  messagingSenderId: '409436987915',
  appId: '1:409436987915:web:a87ceddc8a587397a59d0e',
};
