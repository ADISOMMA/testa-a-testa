import { art as custom } from './art.js';
// Disegni originali su griglia 48x48. Usati nei pacchi e dentro i giochi.
const art = {
  stella: '<path d="M24 4l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 19l14-2z" fill="#ffcf33"/>',
  albero: '<path d="M24 3l10 13h-5l9 12h-6l9 12H7l9-12h-6l9-12h-5z" fill="#0f8b6d"/><path d="M20 40h8v6h-8z" fill="#7a4520"/><circle cx="20" cy="25" r="2.500" fill="#ffcf33"/><circle cx="29" cy="34" r="2.500" fill="#ff6b8a"/>',
  campana: '<path d="M24 5c10 0 12 9 13 19 0 6 3 8 5 11H6c2-3 5-5 5-11C12 14 14 5 24 5z" fill="#f2a900"/><circle cx="24" cy="40" r="5" fill="#a86400"/>',
  pallina: '<circle cx="24" cy="28" r="17" fill="#d0103a"/><path d="M20 6h8v7h-8z" fill="#b9a06a"/><path d="M8 25c10 6 22 6 32 0v6c-10 6-22 6-32 0z" fill="#fff"/>',
  bastoncino: '<path d="M16 45V18c0-14 19-14 19 0v3" fill="none" stroke="#fff" stroke-width="9"/><path d="M16 45V18c0-14 19-14 19 0v3" fill="none" stroke="#d0103a" stroke-width="9" stroke-dasharray="6 6"/>',
  calza: '<path d="M15 5h17v20l9 7c4 4 1 11-5 11H24c-6 0-9-4-9-9z" fill="#d0103a"/><path d="M12 3h23v9H12z" fill="#fff" stroke="#e7b9c3"/>',
  fiocco: '<g stroke="#2a9fc9" stroke-width="4" stroke-linecap="round"><path d="M24 4v40M7 14l34 20M41 14L7 34"/><path d="M19 8l5 4 5-4M19 40l5-4 5 4M8 21l6-3-1-6M40 27l-6 3 1 6M40 21l-6-3 1-6M8 27l6 3-1 6" fill="none" stroke-width="3"/></g>',
  regalo: '<path d="M6 19h36v25H6z" fill="#0f8b8d"/><path d="M3 13h42v9H3z" fill="#13adaf"/><path d="M20 13h8v31h-8z" fill="#ffcf33"/><path d="M24 13C12 13 11 3 17 4c4 0 7 9 7 9s3-9 7-9c6-1 5 9-7 9z" fill="none" stroke="#ffcf33" stroke-width="3.500"/>',
  'regalo-oro': '<path d="M6 19h36v25H6z" fill="#f2a900"/><path d="M3 13h42v9H3z" fill="#ffcf33"/><path d="M20 13h8v31h-8z" fill="#d0103a"/><path d="M24 13C12 13 11 3 17 4c4 0 7 9 7 9s3-9 7-9c6-1 5 9-7 9z" fill="none" stroke="#d0103a" stroke-width="3.500"/>',
  candela: '<path d="M16 20h16v24H16z" fill="#ff8fa6"/><path d="M24 3c7 8 5 14 0 14s-7-6 0-14z" fill="#ffb300"/><path d="M12 41h24v4H12z" fill="#7a4520"/>',
  guanto: '<path d="M14 34V16c0-14 19-14 19 0v5l4-3c5-3 9 3 5 7l-9 9z" fill="#7b4bb3"/><path d="M12 33h22v11H12z" fill="#fff" stroke="#cdb8e6"/>',
  pupazzo: '<circle cx="24" cy="33" r="13" fill="#fff" stroke="#9db7c9" stroke-width="1.500"/><circle cx="24" cy="15" r="9" fill="#fff" stroke="#9db7c9" stroke-width="1.500"/><path d="M15 23h18v5H15z" fill="#d0103a"/><circle cx="21" cy="13" r="1.500"/><circle cx="27" cy="13" r="1.500"/><path d="M24 16l8 2-8 2z" fill="#f28c28"/>',
  lucchetto: '<path d="M14 23v-6c0-14 20-14 20 0v6" fill="none" stroke="#6b5a60" stroke-width="5"/><path d="M8 21h32v23H8z" fill="#f2a900"/><circle cx="24" cy="31" r="4" fill="#4a0a1f"/><path d="M22 31h4v8h-4z" fill="#4a0a1f"/>',
  orologio: '<circle cx="24" cy="26" r="19" fill="#fff" stroke="#0f8b8d" stroke-width="4"/><path d="M24 14v12l8 5" fill="none" stroke="#4a0a1f" stroke-width="4" stroke-linecap="round"/><path d="M19 2h10v5H19z" fill="#0f8b8d"/>',
  numeri: '<rect x="4" y="4" width="18" height="18" fill="#ffcf33"/><rect x="26" y="4" width="18" height="18" fill="#ff8fa6"/><rect x="4" y="26" width="18" height="18" fill="#13adaf"/><path d="M29 35h12M35 29v12" stroke="#4a0a1f" stroke-width="4"/>',
  fumetto: '<path d="M4 6h40v28H24L12 45V34H4z" fill="#fff" stroke="#4a0a1f" stroke-width="2.500"/><path d="M19 16c0-7 11-7 11 0 0 4-5 4-5 8" fill="none" stroke="#d0103a" stroke-width="4"/><circle cx="25" cy="29" r="2.500" fill="#d0103a"/>',
  lettere: '<rect x="3" y="12" width="20" height="24" rx="3" fill="#ffcf33" transform="rotate(-8 13 24)"/><rect x="25" y="12" width="20" height="24" rx="3" fill="#fff" stroke="#4a0a1f" transform="rotate(8 35 24)"/><path d="M9 31l4-13 4 13M10 27h6M32 18v13h7" fill="none" stroke="#4a0a1f" stroke-width="3"/>',
  slitta: '<path d="M4 40h34c6 0 8-4 7-8" fill="none" stroke="#a86400" stroke-width="3.500" stroke-linecap="round"/><path d="M12 34v6M31 34v6" stroke="#a86400" stroke-width="3"/><path d="M5 14c5 0 6 3 7 10h16c5 0 6-5 7-10h7c0 13-4 21-12 21H13C7 35 5 26 5 14z" fill="#d0103a"/><path d="M14 12h12v12H14z" fill="#13adaf"/><path d="M18.500 12h3v12h-3z" fill="#ffcf33"/>',
  renna: '<path d="M14 15C6 12 5 7 6 3M10 11l-6 0M34 15c8-3 9-8 8-12M38 11h6" stroke="#7a4520" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M13 18c0-7 22-7 22 0 0 12-4 26-11 26S13 30 13 18z" fill="#a8642f"/><circle cx="19" cy="22" r="2" /><circle cx="29" cy="22" r="2"/><circle cx="24" cy="37" r="5" fill="#d0103a"/>',
};
export const iconNames = Object.keys(art);
export const icon = (name, attrs = '') =>
  (custom(name) ? `<img class="ico" src="${custom(name)}" alt="" draggable="false" ${attrs}>` : `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true" ${attrs}>${art[name] || ''}</svg>`);

/** La stessa icona come immagine, per i giochi su canvas. */
export function iconImage(name) {
  const img = new Image();
  img.src = custom(name) ?? 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48">${art[name]}</svg>`);
  return img;
}
