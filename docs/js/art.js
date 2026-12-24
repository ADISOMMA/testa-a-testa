// Grafiche personalizzate. Ogni disegno dell'app ha un nome: metti il file in docs/img/ e aggiungi qui una riga,
// per esempio  renna: 'img/renna.webp'.  Quello che manca resta disegnato dal codice. L'elenco completo è in GRAFICHE.md.
export const ART = {
};
export const art = (name) => ART[name] ?? null;

const cache = {};
/** Immagine già in caricamento per il canvas, oppure null se il posto è vuoto. */
export function sprite(name) {
  if (!ART[name]) return null;
  if (!cache[name]) { cache[name] = new Image(); cache[name].src = ART[name]; }
  return cache[name].complete && cache[name].naturalWidth ? cache[name] : null;
}
