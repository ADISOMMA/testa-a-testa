import { firebaseConfig } from './firebase-config.js';

/** Sceglie dove vivono i dati. Le due versioni espongono gli stessi metodi. */
export async function openStore() {
  const demo = !firebaseConfig || new URLSearchParams(location.search).has('prova');
  const module = !demo ? await import('./store-firebase.js') : await import('./store-demo.js');
  return module.create(firebaseConfig);
}
