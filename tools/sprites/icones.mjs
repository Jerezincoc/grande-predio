// Ícones do app (PWA), desenhados com o mesmo motor de pixel art dos sprites.
// Uso: npm run icons   -> public/icons/icon-192.png, icon-512.png, maskable-512.png, apple-touch-icon.png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePNG, hexRGB } from './png.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(dir, '../../public/icons');
fs.mkdirSync(out, { recursive: true });
const { Buf } = new Function(`${fs.readFileSync(path.join(dir, 'engine.js'), 'utf8')}\nreturn { Buf };`)();

const N = 32; // arte em 32x32; o miolo (24x24) cabe na zona segura do ícone "maskable"
function arte() {
  const b = new Buf(N, N);
  // céu de entardecer em faixas
  const ceu = ['#2b2440', '#3a2c4c', '#5a3a58', '#8a4a58', '#c8664a'];
  for (let y = 0; y < N; y++) b.rect(0, y, N, 1, ceu[Math.min(4, Math.floor((y / N) * 5.4))]);
  b.disc(26, 8, 2, '#ffd36b'); // sol baixo
  // prédios do fundo
  b.rect(3, 15, 5, 17, '#3a2c40'); b.rect(24, 12, 6, 20, '#3a2c40');
  // torre modernista em degraus
  const corpo = (x, y, w, h) => { b.rect(x, y, w, h, '#cdbfa8'); b.rect(x, y, 1, h, '#f3e2c4'); b.rect(x + w - 1, y, 1, h, '#a8997f'); b.rect(x, y, w, 1, '#f3e2c4'); };
  corpo(10, 14, 12, 18); corpo(12, 8, 8, 6); corpo(14, 4, 4, 4);
  b.rect(15, 1, 2, 3, '#4a383c'); b.set(15, 0, '#ffd36b'); b.set(16, 0, '#ffd36b'); // antena com luz
  // janelas: grade, algumas acesas
  const acesa = (x, y) => { b.rect(x, y, 2, 2, '#ffd36b'); b.set(x, y, '#fff0b0'); };
  const apag = (x, y) => b.rect(x, y, 2, 2, '#4f7fa0');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) ((r * 3 + c * 5) % 3 === 0 ? apag : acesa)(11 + c * 3, 16 + r * 3);
  for (let c = 0; c < 2; c++) { acesa(13 + c * 4, 9); apag(13 + c * 4, 11); }
  acesa(15, 5);
  // porta e calçada
  b.rect(14, 28, 4, 4, '#2b2024'); b.rect(15, 29, 2, 3, '#ffd36b');
  b.rect(0, 31, N, 1, '#4a383c');
  return b;
}
function png(buf, size, pad = 0) { // amplia por vizinho mais próximo; pad = margem em pixels da arte (maskable)
  const px = new Uint8Array(size * size * 4), inner = size - 2 * Math.round(pad * size / N), off = Math.round(pad * size / N);
  const bg = hexRGB('#2b2440');
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sx = Math.floor((x - off) * N / inner), sy = Math.floor((y - off) * N / inner);
    const c = sx >= 0 && sy >= 0 && sx < N && sy < N && x >= off && y >= off ? buf.d[sy * N + sx] : null;
    const [r, g, bl] = c ? hexRGB(c) : bg, o = (y * size + x) * 4;
    px[o] = r; px[o + 1] = g; px[o + 2] = bl; px[o + 3] = 255;
  }
  return encodePNG(size, size, px);
}
const a = arte();
fs.writeFileSync(path.join(out, 'icon-192.png'), png(a, 192));
fs.writeFileSync(path.join(out, 'icon-512.png'), png(a, 512));
fs.writeFileSync(path.join(out, 'maskable-512.png'), png(a, 512, 4)); // 4/32 de margem por lado
fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), png(a, 180));
console.log('ícones: 4 arquivos em public/icons');
