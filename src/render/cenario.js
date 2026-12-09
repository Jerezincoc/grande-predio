// Cenário em volta do prédio: céu em gradiente com sol, lua, nuvens e cidade ao fundo; calçada em pedra
// portuguesa, rua com carros e passantes; fachada (azulejo, número do andar, letreiro, telhado).
// Tudo desenhado em pixels de arte; o ciclo vem de `luz.js`. Nada aqui muda regra de jogo.
import { C, mix } from './palette.js';
import { ambient, colorAt, darkness, smooth } from './luz.js';
import { sceneryOf } from './sprites.js';

export const GROUND_H = 24;
const hash = (n) => { n = Math.imul((n | 0) ^ 0x9e3779b9, 2246822507); n ^= n >>> 15; n = Math.imul(n, 3266489909); n ^= n >>> 13; return n >>> 0; };
const rnd = (n) => hash(n) / 4294967296;

const SKY_TOP = { dia: '#79b4c6', entardecer: '#7a4a78', noite: '#12132a' };
const SKY_HOR = { dia: '#c4e2dc', entardecer: '#f2a866', noite: '#2e2c52' };
const FAR = { dia: '#a4bec6', entardecer: '#b2625a', noite: '#201c34' };
const NEAR = { dia: '#8caab6', entardecer: '#8a4a4c', noite: '#14121f' };
const CLOUD = { dia: '#f6f0e0', entardecer: '#f6b49a', noite: '#3a3a64' };

/** Cor do ambiente aplicada a uma cor da fachada ou da rua. */
export const shader = (B, hour) => { const a = ambient(B, hour); return (hex) => mix(hex, a.col, a.k); };

let skyCache = null; // { key, canvas }
/** Céu em faixas com dithering entre elas, desenhado num canvas guardado enquanto a cor não muda. */
export function drawSky(ctx, B, view, hour) {
  const top = colorAt(B, SKY_TOP, hour), hor = colorAt(B, SKY_HOR, hour);
  const w = view.w + 16, h = view.h + 16, key = `${top}|${hor}|${w}|${h}`;
  if (!skyCache || skyCache.key !== key) {
    const cv = skyCache?.canvas ?? document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), N = 9, bh = Math.ceil(h / N);
    for (let k = 0; k < N; k++) { g.fillStyle = mix(top, hor, (k / (N - 1)) ** 1.4); g.fillRect(0, k * bh, w, bh + 1); }
    for (let k = 1; k < N; k++) { // dithering na emenda das faixas
      g.fillStyle = mix(top, hor, ((k - 1) / (N - 1)) ** 1.4);
      for (let x = 0; x < w; x += 2) { g.fillRect(x, k * bh, 1, 1); g.fillRect(x + 1, k * bh + 1, 1, 1); }
    }
    skyCache = { key, canvas: cv };
  }
  ctx.drawImage(skyCache.canvas, -8, -8);
}

/** Sol e lua em arco, estrelas que aparecem com a noite e nuvens à deriva. `t` = 0 deixa tudo parado. */
export function drawSkyLife(ctx, B, view, hour, t, groundY) {
  const dark = darkness(B, hour), W = view.w, span = groundY - 30;
  // sol: de dayFrom a nightFrom; lua: do pôr do sol ao nascer
  const { dayFrom, nightFrom } = B.clock;
  const sf = (hour - dayFrom) / (nightFrom - dayFrom);
  if (sf > -0.04 && sf < 1.04) {
    const x = Math.round(14 + sf * (W - 28)), y = Math.round(groundY - 6 - Math.sin(Math.max(0, Math.min(1, sf)) * Math.PI) * span * 0.6);
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff0b8'; ctx.fillRect(x - 8, y - 5, 17, 11); ctx.fillRect(x - 5, y - 8, 11, 17); ctx.globalAlpha = 1;
    ctx.fillStyle = sf < 0.12 || sf > 0.88 ? '#ffb070' : '#ffe9a8';
    ctx.fillRect(x - 3, y - 4, 7, 9); ctx.fillRect(x - 4, y - 3, 9, 7);
    ctx.fillStyle = '#fff6d0'; ctx.fillRect(x - 2, y - 3, 3, 2);
  }
  const nl = (((hour - nightFrom + 24) % 24) / (24 - nightFrom + dayFrom));
  if (nl >= 0 && nl <= 1) {
    const x = Math.round(14 + nl * (W - 28)), y = Math.round(groundY - 6 - Math.sin(nl * Math.PI) * span * 0.55);
    ctx.fillStyle = C.creme; ctx.fillRect(x - 2, y - 4, 5, 9); ctx.fillRect(x - 3, y - 3, 7, 7);
    ctx.fillStyle = colorAt(B, SKY_TOP, hour); ctx.fillRect(x + 1, y - 3, 3, 5); ctx.fillRect(x, y - 2, 1, 3);
  }
  if (dark > 0.35) {
    ctx.fillStyle = C.creme;
    const tw = t === 0 ? 0 : Math.floor(t * 0.8);
    for (let i = 0; i < 46; i++) {
      const x = (i * 7919 + 13) % W, y = (i * i * 31 + i * 17) % Math.max(1, groundY - 6);
      if (dark > 0.35 + (i % 9) * 0.07 && (i + tw) % 7) ctx.fillRect(x, y, 1, 1);
    }
  }
  // nuvens
  const cc = colorAt(B, CLOUD, hour);
  ctx.fillStyle = cc;
  for (let k = 0; k < 5; k++) {
    const sp = 1.4 + rnd(k * 3) * 1.6, wd = 22 + Math.floor(rnd(k * 5 + 1) * 22);
    const x = Math.floor(((rnd(k * 7 + 2) * (W + 80) + t * sp) % (W + 80)) - 40), y = Math.floor(10 + rnd(k * 11 + 3) * Math.max(10, groundY * 0.4));
    if (dark > 0.8 && k > 1) continue;
    ctx.fillRect(x + 4, y + 4, wd - 8, 4); ctx.fillRect(x, y + 6, wd, 4); ctx.fillRect(x + 8, y + 1, wd * 0.4 | 0, 5); ctx.fillRect(x + (wd * 0.5 | 0), y + 3, wd * 0.3 | 0, 4);
    ctx.fillStyle = mix(cc, '#1c1218', 0.12); ctx.fillRect(x + 2, y + 9, wd - 4, 1); ctx.fillStyle = cc;
  }
}

/** Cidade ao fundo em duas camadas com parallax; as janelas acendem aos poucos (cada uma no seu momento). */
export function drawSkyline(ctx, B, view, hour, groundY, cam) {
  const dark = darkness(B, hour);
  for (const [layer, par, tab, step, hMin, hVar] of [[0, 0.35, FAR, 19, 52, 64], [1, 0.6, NEAR, 23, 30, 56]]) {
    const col = colorAt(B, tab, hour), base = groundY - cam * (1 - par);
    ctx.fillStyle = col;
    for (let x = -step, k = 0; x < view.w + step; k++) {
      const bw = 12 + Math.floor(rnd(k * 13 + layer * 101) * (step - 4)), bh = Math.floor(hMin + rnd(k * 17 + layer * 59) * hVar);
      const y = Math.round(base - bh), rh = bh + cam * (1 - par) + 4;
      ctx.fillRect(x, y, bw, rh);
      if (rnd(k * 19 + layer) < 0.4) ctx.fillRect(x + 2, y - 3, bw - 4, 3); // coroa
      if (rnd(k * 23 + layer) < 0.3) ctx.fillRect(x + (bw >> 1), y - 8, 1, 8); // antena
      // janelas: acendem entre o entardecer e a noite, cada uma num instante
      if (dark > 0.05 || layer === 1) {
        for (let j = 0; j < bh - 6; j += 5) for (let i = 2; i < bw - 3; i += 4) {
          const thr = rnd(k * 31 + i * 7 + j * 3 + layer), on = dark > 0.2 + thr * 0.7 && thr < 0.8;
          if (on) { ctx.fillStyle = thr < 0.3 ? '#ffd36b' : '#f0b878'; ctx.fillRect(x + i, y + 4 + j, 2, 2); }
          else if (dark < 0.3 && layer === 1) { ctx.fillStyle = mix(col, '#cfe6e8', 0.35); ctx.fillRect(x + i, y + 4 + j, 2, 2); }
        }
        ctx.fillStyle = col;
      }
      x += bw + 1 + Math.floor(rnd(k * 29 + layer) * 3);
    }
  }
}

// ---------- calçada e rua ----------
/** Calçada de pedra portuguesa, guia e asfalto com faixa. `gy` = y do chão. */
export function drawGround(ctx, B, view, hour, gy) {
  const sh = shader(B, hour), W = view.w + 16, x0 = -8, bottom = view.h + 16 - gy;
  ctx.fillStyle = sh('#bfb098'); ctx.fillRect(x0, gy, W, 10);
  for (let r = 0; r < 3; r++) for (let x = x0 + ((r % 2) * 4); x < x0 + W; x += 8) { // pedra portuguesa: mosaico claro e escuro em ondas
    const dk = ((x >> 3) + r) % 3 === 0;
    ctx.fillStyle = sh(dk ? '#8a7d6a' : '#d8ccb4'); ctx.fillRect(x, gy + 1 + r * 3, 4, 3);
    ctx.fillStyle = sh('#a8997f'); ctx.fillRect(x, gy + 3 + r * 3, 4, 1);
  }
  ctx.fillStyle = sh('#e0d4bc'); ctx.fillRect(x0, gy + 10, W, 1); // guia
  ctx.fillStyle = sh('#8a7a68'); ctx.fillRect(x0, gy + 11, W, 1);
  ctx.fillStyle = sh('#6a6458'); ctx.fillRect(x0, gy + 12, W, Math.max(12, bottom - 12));
  ctx.fillStyle = sh('#5a5448'); ctx.fillRect(x0, gy + 12, W, 1); ctx.fillRect(x0, gy + 22, W, 2);
  ctx.fillStyle = sh('#e8d8a8');
  for (let x = x0 + 3; x < x0 + W; x += 16) ctx.fillRect(x, gy + 17, 8, 1); // faixa tracejada
  ctx.fillStyle = sh('#4a4438'); for (let i = 0; i < 14; i++) ctx.fillRect(x0 + (hash(i * 5) % W), gy + 13 + (hash(i * 11) % 9), 2, 1); // remendos do asfalto
}

function sprite(ctx, sh, id, col, row, x, y, flip) {
  if (!sh) return;
  const sx = col * sh.w, sy = row * sh.h;
  if (!flip) { ctx.drawImage(sh.img, sx, sy, sh.w, sh.h, Math.round(x), Math.round(y), sh.w, sh.h); return; }
  ctx.save(); ctx.translate(Math.round(x) + sh.w, Math.round(y)); ctx.scale(-1, 1);
  ctx.drawImage(sh.img, sx, sy, sh.w, sh.h, 0, 0, sh.w, sh.h); ctx.restore();
}

const faseRow = (B, hour) => { const { dayFrom, duskFrom, nightFrom } = B.clock; return hour >= dayFrom && hour < duskFrom ? 0 : hour >= duskFrom && hour < nightFrom ? 1 : 2; };

/** Poste, ipê, banco, lixeira e vira-lata na calçada; carros na rua; passantes. x0/bw = prédio. */
export function drawStreetLife(ctx, B, view, hour, t, gy, x0, bw) {
  const rua = sceneryOf('rua'), pas = sceneryOf('passantes');
  const row = faseRow(B, hour), feet = gy + 9, W = view.w;
  const lamp = row > 0;
  if (rua) {
    const put = (col, x, dy = 0, flip = false) => sprite(ctx, rua, 'rua', col, row, x - 16, feet - 31 + dy, flip);
    put(0, x0 - 7); // poste à esquerda, junto ao pilar
    put(1, x0 - 30);
    put(2, x0 + bw + 14); put(6, x0 + bw + 3);
    put(0, x0 + bw + 40, 0, true);
    put(7, x0 + SKEW(bw), 1); // vira-lata em frente ao prédio
    if (lamp) { // halo do poste na calçada
      ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffd9a0';
      for (const px of [x0 - 7 + 6, x0 + bw + 40 - 6]) { ctx.fillRect(px - 10, feet - 3, 20, 4); ctx.fillRect(px - 6, feet - 6, 12, 8); }
      ctx.globalAlpha = 1;
    }
    // carros: dois sentidos, períodos diferentes
    const cars = [[0, 1, 26, 17, 0], [1, -1, 19, 23, 1], [2, 1, 31, 29, 2], [0, -1, 23, 37, 3]];
    for (const [kind, dir, speed, off, k] of cars) {
      const span = W + 120, cyc = (t * speed + off * 13) / span, n = Math.floor(cyc);
      if (t === 0 && k > 1) continue;
      const kk = (kind + n + k) % 3, p = (cyc - n) * span - 60, x = dir > 0 ? p : W - p;
      if (hour >= B.clock.nightFrom || hour < B.clock.dayFrom) { if ((n + k) % 3 === 0) continue; } // de madrugada, menos carros
      sprite(ctx, rua, 'rua', 3 + kk, row, x - 16, gy + (dir > 0 ? 23 : 19) - 31, dir < 0);
    }
  }
  if (pas) {
    const night = row === 2, count = night ? 1 : 3;
    for (let k = 0; k < count; k++) {
      const dir = k % 2 ? -1 : 1, speed = 9 + k * 3, span = W + 80, cyc = (t * speed + k * 61) / span, n = Math.floor(cyc);
      const who = (k * 2 + n * 3 + 1) % 6, p = (cyc - n) * span - 40, x = dir > 0 ? p : W - p;
      const fr = t === 0 ? 0 : Math.floor(t * 4 + k) % 8;
      sprite(ctx, pas, 'passantes', fr, who * 3 + row, x - 13, gy + 5 + (k % 3) * 2 - 29, dir < 0);
    }
  }
}
const SKEW = (bw) => Math.round(bw * 0.58);

// ---------- fachada ----------
const G = {
  '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001',
  '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110',
  G: '111100101101111', R: '110101110101101', A: '010101111101101', N: '101111111111101', D: '110101101101110', E: '111100110100111',
  P: '110101110100100', I: '111010010010111', O: '111101101101111',
};
/** Escreve `txt` com a fonte 3×5 (letras do letreiro e números dos andares). */
export function glyphs(ctx, txt, x, y, color, gap = 1) {
  ctx.fillStyle = color;
  for (const ch of txt) {
    if (ch === ' ') { x += 2; continue; }
    const g = G[ch === 'É' ? 'E' : ch]; if (!g) continue;
    for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(x + (i % 3), y + Math.floor(i / 3), 1, 1);
    if (ch === 'É') ctx.fillRect(x + 1, y - 2, 1, 1);
    x += 3 + gap;
  }
  return x;
}
export const glyphsWidth = (txt) => [...txt].reduce((s, ch) => s + (ch === ' ' ? 2 : 4), -1);

let azulejo = null;
/** Quatro peças de azulejo 4×4 (quadrado dividido na diagonal, azul e branco), no estilo dos painéis modernistas. */
function azulejoSheet() {
  if (azulejo) return azulejo;
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 4;
  const g = cv.getContext('2d');
  for (let o = 0; o < 4; o++) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const u = o === 0 ? i + j : o === 1 ? 3 - i + j : o === 2 ? 6 - i - j : i + 3 - j; // quatro orientações
    g.fillStyle = u < 3 ? '#4f7fa0' : u === 3 ? '#9ac0c8' : '#f2eee0';
    g.fillRect(o * 4 + i, j, 1, 1);
  }
  return (azulejo = cv);
}

/** Pilares laterais com identidade: número do andar (esquerda) e painel de azulejo (direita). */
export function drawPilares(ctx, B, hour, x0, bw, y, floorNo, roomH) {
  const sh = shader(B, hour);
  // esquerda: número gravado no concreto
  glyphs(ctx, String(floorNo), x0 + (floorNo > 9 ? 0 : 2), y + 5, sh('#8a7a68'));
  ctx.fillStyle = sh('#8a7a68'); ctx.fillRect(x0 + 1, y + 12, 6, 1);
  // direita: painel de azulejo em quatro peças que giram a cada andar (nunca o mesmo desenho dois andares seguidos)
  const sheet = azulejoSheet(), px = x0 + bw - 8;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) {
    const o = hash(floorNo * 17 + r * 5 + c * 3) % 4;
    ctx.drawImage(sheet, o * 4, 0, 4, 4, px + c * 4, y + 2 + r * 4, 4, 4);
  }
  const a = ambient(B, hour);
  ctx.globalAlpha = Math.min(0.7, a.k * 1.1); ctx.fillStyle = a.col; ctx.fillRect(px, y, 8, roomH); ctx.globalAlpha = 1;
}

/** Poço do elevador com cobogó nas laterais da cabine. */
export function drawPoco(ctx, B, hour, cx, y, coreW, roomH) {
  const sh = shader(B, hour);
  ctx.fillStyle = sh(C.poco); ctx.fillRect(cx, y, coreW, roomH);
  ctx.fillStyle = sh(C.concretoEscuro); ctx.fillRect(cx + 2, y + 2, coreW - 4, roomH - 2);
  ctx.fillStyle = sh('#8a7a68');
  for (const x of [cx + 3, cx + coreW - 6]) for (let j = 5; j < roomH - 4; j += 4) { ctx.fillRect(x, j + y, 2, 2); ctx.fillRect(x + 1, j + y + 2, 2, 2); }
  ctx.fillStyle = sh('#4a3e36'); ctx.fillRect(cx + 5, y + 2, 1, roomH - 2); ctx.fillRect(cx + coreW - 6, y + 2, 1, roomH - 2);
}

/** Telhado: cobogó, caixa d'água sobre pernas, antena com parabólicas, casinha de máquinas, varal e letreiro. */
export function drawTelhado(ctx, B, hour, t, x0, bw, y) {
  const sh = shader(B, hour), dark = darkness(B, hour);
  const wx = x0 + bw - 58, ax = x0 + 24;
  ctx.fillStyle = sh(C.terracota); ctx.fillRect(x0, y, bw, 8);
  ctx.fillStyle = sh(C.concretoSombra);
  for (let i = 2; i < bw - 2; i += 4) for (let j = 1; j < 7; j += 3) ctx.fillRect(x0 + i, y + j + ((i >> 2) % 2), 2, 2);
  ctx.fillStyle = sh(C.concreto); ctx.fillRect(x0 - 3, y - 2, bw + 6, 2);
  ctx.fillStyle = sh('#e0d4bc'); ctx.fillRect(x0 - 3, y - 2, bw + 6, 1);
  // casinha de máquinas com porta e chaminé
  const cx = wx - 34; ctx.fillStyle = sh(C.concreto); ctx.fillRect(cx, y - 16, 24, 14); ctx.fillStyle = sh(C.concretoSombra); ctx.fillRect(cx, y - 16, 24, 2); ctx.fillRect(cx + 21, y - 16, 3, 14);
  ctx.fillStyle = sh('#4a3e36'); ctx.fillRect(cx + 4, y - 11, 6, 9); ctx.fillStyle = sh('#e8c060'); ctx.fillRect(cx + 15, y - 12, 4, 4);
  ctx.fillStyle = sh(C.concretoEscuro); ctx.fillRect(cx + 14, y - 22, 4, 6);
  // caixa d'água sobre pernas, com ferrugem e cano
  ctx.fillStyle = sh(C.concretoEscuro); for (const lx of [wx + 2, wx + 12, wx + 22]) ctx.fillRect(lx, y - 6, 3, 4);
  ctx.fillStyle = sh(C.concretoSombra); ctx.fillRect(wx, y - 32, 28, 26); ctx.fillStyle = sh(C.concreto); ctx.fillRect(wx, y - 34, 28, 4); ctx.fillRect(wx + 2, y - 32, 6, 26);
  ctx.fillStyle = sh('#8a5a3c'); ctx.fillRect(wx + 18, y - 30, 2, 7); ctx.fillRect(wx + 19, y - 23, 1, 5); ctx.fillRect(wx + 10, y - 12, 1, 6);
  ctx.fillStyle = sh('#5a5a66'); ctx.fillRect(wx + 24, y - 20, 2, 14);
  // antena com duas parabólicas
  ctx.fillStyle = sh(C.concretoEscuro);
  ctx.fillRect(ax, y - 38, 1, 36); ctx.fillRect(ax - 5, y - 31, 11, 1); ctx.fillRect(ax - 3, y - 25, 7, 1);
  ctx.fillRect(ax + 12, y - 10, 1, 8); ctx.fillStyle = sh('#cfc8c4'); ctx.fillRect(ax + 9, y - 16, 7, 5); ctx.fillRect(ax + 10, y - 17, 5, 1); ctx.fillStyle = sh('#8a8a96'); ctx.fillRect(ax + 10, y - 15, 5, 3); ctx.fillStyle = sh('#4a4a56'); ctx.fillRect(ax + 12, y - 14, 1, 1);
  ctx.fillStyle = Math.floor(t * 1.5) % 2 || t === 0 ? C.ambar : sh('#8a5a3c'); ctx.fillRect(ax, y - 39, 1, 1); // luz de aviso piscando
  // varal com roupa balançando
  const vx = x0 + 60, sw = t === 0 ? 0 : Math.round(Math.sin(t * 1.3));
  ctx.fillStyle = sh('#5a4e44'); ctx.fillRect(vx, y - 12, 1, 10); ctx.fillRect(vx + 24, y - 12, 1, 10); ctx.fillRect(vx, y - 12, 25, 1);
  [['#f2eee0', 3], ['#e8806a', 9], ['#4f7fa0', 15], ['#e8c84c', 20]].forEach(([c, dx], i) => { ctx.fillStyle = sh(c); ctx.fillRect(vx + dx + (i % 2 ? sw : 0), y - 11, 4, 6 - (i % 2)); });
  // letreiro luminoso "GRANDE PRÉDIO" sobre o cobogó (liga ao entardecer)
  const txt = 'GRANDE PRÉDIO', tw = glyphsWidth(txt), sx = x0 + 8, sy = y - 9;
  ctx.fillStyle = sh(C.concretoEscuro); ctx.fillRect(sx - 2, sy - 3, tw + 4, 11);
  ctx.fillStyle = sh('#2b2024'); ctx.fillRect(sx - 1, sy - 2, tw + 2, 9);
  glyphs(ctx, txt, sx, sy, dark > 0.3 ? C.ambar : sh('#c8664a'));
  if (dark > 0.3) { ctx.globalAlpha = 0.2 * dark; ctx.fillStyle = C.ambar; ctx.fillRect(sx - 4, sy - 5, tw + 8, 15); ctx.globalAlpha = 1; }
}
