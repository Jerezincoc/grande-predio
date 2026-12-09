// Variante de arte de uma sala: só do id da própria sala (estável ao recarregar, mudar de fase ou ganhar vizinha).
export const hashId = (n) => { n = Math.imul(n + 1, 2246822507); n ^= n >>> 15; n = Math.imul(n, 3266489909); return (n ^ (n >>> 13)) >>> 0; };
export const VARIANTS = 4;
/** 0..VARIANTS-1 */
export const variantOf = (id) => hashId(id) % VARIANTS;
