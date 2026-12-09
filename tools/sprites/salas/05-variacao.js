// ===== arte v2: variação por instância, adereços vividos e desgaste =====
// O gerador desenha cada sala NV vezes (variantes 0..NV-1). A variante 0 é a cena autoral; as outras
// espelham a sala, trocam a paleta dos móveis e das paredes e mudam os moradores (cabelo, roupa, pele).
// Em TODAS as variantes entram adereços pequenos e imperfeitos (bilhete, conta, calendário, roupa no varal,
// sapatos, caixas, manchas de umidade...) e sombra de teto/quina. Os adereços só entram onde nenhum quadro
// de nenhuma fase tem móvel ou gente (máscara de espaço livre), então nunca piscam nem ficam sobre alguém.
// Tudo determinístico: mesma sala + variante + nível = mesmos pixels.
const NV = 4;
const VAR = { v: 0, id: "" };
const _h = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const _rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function _hsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function _hex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
}
const hueShift = (hex, dh, ds = 0, dl = 0) => { const [h, s, l] = _hsl(hex); return _hex(h + dh, s + ds, l + dl); };

// Famílias recoloridas por variante: só cores de móvel e parede (céu, pele, fogo, âmbar e verdes ficam como estão).
const KEEP = new Set(["#7a3a2c", "#b8604a", "#a8523c", "#6a3228", "#8a4a3a", "#6a4a44", "#4a3430", "#c8402c", "#ff5a3c", "#f08a2c", "#d8402c", "#e8742c", "#ffd36b", "#e0b860", "#a8803c"]);
const _fam = new Map();
function famOf(hex) {
  let f = _fam.get(hex); if (f !== undefined) return f;
  const [h, s, l] = _hsl(hex); f = null;
  if (!KEEP.has(hex)) {
    if (h >= 198 && h <= 232 && s > .28 && l > .22 && l < .7) f = "azul";
    else if ((h <= 21 || h >= 345) && s >= .33 && s <= .6 && l > .28 && l < .62) f = "terra";
    else if (h >= 25 && h <= 55 && s >= .15 && s <= .42 && l >= .6 && l <= .86) f = "parede";
    else if (h >= 34 && h <= 46 && s > .42 && s <= .72 && l >= .3 && l <= .7) f = "ocre";
  }
  _fam.set(hex, f); return f;
}
//            azul            terracota/vinho     parede
const TONS = [null,
  { azul: [145, 0, 0], terra: [190, 0, 0], parede: [8, 0, 0], ocre: [160, 0, 0] },
  { azul: [-70, 0, 0], terra: [45, 0, 0], parede: [30, 0, -.02], ocre: [-28, 0, 0] },
  { azul: [45, 0, 0], terra: [-30, 0, 0], parede: [-22, .04, 0], ocre: [95, 0, 0] },
];
function recolor(b, v) {
  const T = TONS[v]; if (!T) return;
  const memo = new Map();
  for (let i = 0; i < b.d.length; i++) {
    const c = b.d[i]; if (!c) continue;
    let r = memo.get(c);
    if (r === undefined) { const f = famOf(c); r = f ? hueShift(c, T[f][0], T[f][1], T[f][2]) : c; memo.set(c, r); }
    b.d[i] = r;
  }
}
function flipBuf(c) { // espelha a sala (e as luzes)
  const b = c.b, w = b.w;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < (w >> 1); i++) { const a = j * w + i, z = j * w + w - 1 - i, t = b.d[a]; b.d[a] = b.d[z]; b.d[z] = t; }
  for (const l of c.lights) l.x = w - 1 - l.x;
}

// ----- moradores diferentes por variante -----
const HAIRS = ["#1c1218", "#2b2024", "#3a2a22", "#5a3a2c", "#7a4a2c", "#a8602c", "#8a8a96"];
const STY = ["short", "curly", "bun"];
const _gente = new Map();
function varGente(st) {
  const v = VAR.v; if (!v || st.fixed) return st;
  const key = v + "|" + st.hair + "|" + st.top[1] + "|" + st.skin + "|" + st.style;
  let o = _gente.get(key); if (o) return o;
  const hh = _h(key), uniform = !!st.hat || !!st.garment;
  o = Object.assign({}, st);
  o.skin = (st.skin + v + (hh % 2)) % 4;
  if (st.style !== "white" && st.style !== "bald") {
    o.hair = HAIRS[(HAIRS.indexOf(st.hair) + v * 2 + (hh % 3) + 7) % HAIRS.length];
    if (!st.hat) o.style = STY[(Math.max(0, STY.indexOf(st.style)) + v + (hh % 2)) % 3];
  }
  if (!uniform) {
    const dh = [0, 70, -110, 150][v] + (hh % 5) * 9, dl = (hh % 3 - 1) * .05;
    o.top = st.top.map((c) => hueShift(c, dh, 0, dl)); o.sleeve = o.top;
    o.pant = st.pant.map((c) => hueShift(c, [0, 20, -25, 35][v], 0, ((hh >> 3) % 3 - 1) * .04));
    if (v === 2 && !st.glasses && hh % 3 === 0) o.glasses = true;
    if (v === 3 && st.glasses && hh % 2 === 0) o.glasses = false;
  }
  _gente.set(key, o); return o;
}

// ----- adereços -----
// cada um: k = onde cabe ('w' parede, 'f' chão, 'a' parede ou chão), w/h, grupos que usam, peso por nível de reforma,
// draw(b, x, y, R, pal, nivel). Pixels pequenos de propósito: o que denuncia IA é o liso e o simétrico.
const P_NOTA = ["#f6e27a", "#f2a0b0", "#a8d8f0", "#cfe8a8"];
const pick = (R, a) => a[Math.floor(R() * a.length) % a.length];
const PROPS = [
  { id: "nota", k: "w", w: 3, h: 3, g: ["moradia", "comércio", "serviço", "subsolo", "térreo"], wt: [3, 3, 1], draw(b, x, y, R) { const c = pick(R, P_NOTA); b.rect(x, y, 3, 3, c); b.set(x, y, mixc(c, "#ffffff", .5)); b.set(x + 1, y + 1, "#6a5a50"); b.set(x + 2, y + 1, "#6a5a50"); b.set(x + 1, y - 1, "#c8402c"); } },
  { id: "conta", k: "w", w: 4, h: 6, g: ["moradia", "comércio"], wt: [4, 2, 1], draw(b, x, y, R) { b.rect(x, y, 4, 6, "#f2eee0"); b.rect(x, y, 4, 1, "#c8402c"); b.set(x + 1, y + 2, "#8a8478"); b.set(x + 2, y + 2, "#8a8478"); b.set(x + 1, y + 3, "#8a8478"); b.set(x + 1, y + 4, "#c8402c"); b.set(x + 3, y + 5, "#c8a0a0"); b.rect(x, y + 5, 4, 1, "#d8d0bc"); } },
  { id: "calend", k: "w", w: 5, h: 7, g: ["moradia", "comércio", "serviço"], wt: [2, 3, 2], draw(b, x, y, R) { b.rect(x, y, 5, 7, "#f2eee0"); b.rect(x, y, 5, 2, pick(R, ["#c8402c", "#4f7fa0", "#5f8a6a"])); b.set(x + 2, y - 1, "#2b2024"); for (let j = 3; j < 7; j += 2) for (let i = 0; i < 5; i += 2) b.set(x + i, y + j, "#8a8478"); b.set(x + 1 + Math.floor(R() * 3), y + 3 + Math.floor(R() * 2) * 2, "#c8402c"); b.rect(x, y + 6, 5, 1, "#d8d0bc"); } },
  { id: "relogio", k: "w", w: 5, h: 5, g: ["moradia", "comércio", "térreo", "serviço"], wt: [1, 3, 3], draw(b, x, y, R) { b.rect(x + 1, y, 3, 5, "#2b2024"); b.rect(x, y + 1, 5, 3, "#2b2024"); b.rect(x + 1, y + 1, 3, 3, "#f6f0e0"); const m = Math.floor(R() * 4); b.set(x + 2, y + 2, "#2b2024"); b.set(x + [2, 3, 2, 1][m], y + [1, 2, 3, 2][m], "#2b2024"); } },
  { id: "quadro", k: "w", w: 6, h: 5, g: ["moradia", "térreo", "comércio"], wt: [1, 3, 5], draw(b, x, y, R, pal, n) { picture(b, x, y, 6, 5, pick(R, ["mar", "sol", "pred", "gato", "x"]), Math.max(n, 1)); } },
  { id: "poster", k: "w", w: 5, h: 8, g: ["moradia"], wt: [2, 3, 2], draw(b, x, y, R, pal) { const c = pick(R, ["#e8c84c", "#e8806a", "#9ac0c8", "#cfe8a8"]); b.rect(x, y, 5, 8, c); b.rect(x + 1, y + 1, 3, 3, mixc(c, "#2b2024", .55)); b.rect(x + 1, y + 5, 3, 1, "#2b2024"); b.rect(x + 1, y + 6, 2, 1, "#2b2024"); b.set(x, y, "#f2eee0"); b.set(x + 4, y, "#f2eee0"); } },
  { id: "cartaz", k: "w", w: 7, h: 9, g: ["comércio"], wt: [2, 3, 3], draw(b, x, y, R) { const c = pick(R, ["#f6e27a", "#f2eee0", "#f2a0b0"]); b.rect(x, y, 7, 9, c); b.rect(x, y, 7, 2, "#c8402c"); for (let i = 1; i < 6; i++) b.rect(x + i, y + 3, 1, 1 + (i * 5 % 3), "#2b2024"); b.rect(x + 1, y + 7, 5, 1, "#2b2024"); b.set(x, y + 8, mixc(c, "#2b2024", .2)); } },
  { id: "lousa", k: "w", w: 10, h: 7, g: ["comércio"], wt: [3, 3, 2], draw(b, x, y, R) { b.rect(x, y, 10, 7, "#6a4a38"); b.rect(x + 1, y + 1, 8, 5, "#2f4a40"); for (let j = 0; j < 3; j++) { const l = 3 + Math.floor(R() * 5); b.rect(x + 2, y + 2 + j * 1.5 | 0, l, 1, "#e8e4e0"); } b.set(x + 8, y + 5, "#e8c84c"); } },
  { id: "aviso", k: "w", w: 5, h: 5, g: ["serviço", "subsolo", "térreo"], wt: [2, 3, 3], draw(b, x, y) { b.rect(x + 2, y, 1, 1, "#2b2024"); b.rect(x + 1, y + 1, 3, 1, "#2b2024"); b.rect(x + 1, y + 2, 3, 1, "#f2c83c"); b.rect(x, y + 3, 5, 2, "#2b2024"); b.rect(x + 1, y + 3, 3, 1, "#f2c83c"); b.rect(x + 1, y + 4, 3, 1, "#f2c83c"); b.set(x + 2, y + 3, "#2b2024"); b.set(x + 2, y + 2, "#2b2024"); } },
  { id: "mural", k: "w", w: 9, h: 7, g: ["térreo", "serviço", "subsolo", "comércio"], wt: [3, 3, 3], draw(b, x, y, R) { b.rect(x, y, 9, 7, "#6a4a38"); b.rect(x + 1, y + 1, 7, 5, "#b07a52"); for (let k = 0; k < 4; k++) { b.rect(x + 1 + (k * 2) % 6, y + 1 + (k * 3) % 3, 2, 2, pick(R, P_NOTA)); b.set(x + 1 + (k * 2) % 6, y + 1 + (k * 3) % 3, "#c8402c"); } } },
  { id: "umidade", k: "w", w: 8, h: 6, g: ["moradia", "comércio", "serviço", "térreo", "subsolo"], wt: [5, 1, 0], wear: true, draw(b, x, y, R) { for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { const d = Math.hypot((i - 3.5) / 4, (j - 1.5) / (2 + (i % 2))); if (d < 1 && bay(i, j) < 1.1 - d) { const c = b.get(x + i, y + j); if (c) b.set(x + i, y + j, mixc(c, "#3a2a22", .16 + .1 * (1 - d))); } } } },
  { id: "rachadura", k: "w", w: 7, h: 9, g: ["moradia", "comércio", "serviço", "subsolo", "térreo"], wt: [4, 1, 0], wear: true, draw(b, x, y, R) { let cx = x + 3; for (let j = 0; j < 9; j++) { cx += Math.floor(R() * 3) - 1; const c = b.get(cx, y + j); if (c) b.set(cx, y + j, mixc(c, "#1c1218", .42)); } } },
  { id: "teia", k: "w", w: 5, h: 5, g: ["moradia", "serviço", "subsolo", "comércio"], wt: [3, 1, 0], wear: true, corner: true, draw(b, x, y, R, pal, n, side) { for (let i = 0; i < 5; i++) { const xx = side ? x + 4 - i : x + i; b.set(xx, y + (i > 0 ? 0 : 0), "#cfc8c4"); b.set(side ? x + 4 : x, y + i, "#cfc8c4"); } b.set(side ? x + 3 : x + 1, y + 1, "#cfc8c4"); b.set(side ? x + 2 : x + 2, y + 2, "#cfc8c4"); } },
  { id: "varal", k: "w", w: 18, h: 9, g: ["moradia"], wt: [3, 3, 1], draw(b, x, y, R, pal) { for (let i = 0; i < 18; i++) b.set(x + i, y + Math.round(Math.sin(i / 17 * Math.PI) * 2), "#5a4e44"); const cs = ["#f2eee0", "#e8806a", "#4f7fa0", "#e8c84c", "#9ac0c8", "#c8664a"]; let i = 2; while (i < 15) { const w2 = 2 + Math.floor(R() * 3), hh = 3 + Math.floor(R() * 3), c = pick(R, cs); const sag = Math.round(Math.sin(i / 17 * Math.PI) * 2); b.rect(x + i, y + sag + 1, w2, hh, c); b.rect(x + i, y + sag + hh, w2, 1, mixc(c, "#1c1218", .25)); b.set(x + i, y + sag, "#8a7a68"); i += w2 + 2; } } },
  { id: "sapatos", k: "f", w: 6, h: 2, g: ["moradia"], wt: [4, 3, 1], draw(b, x, y, R) { const c = pick(R, ["#2b2024", "#c8402c", "#e8e4e0", "#4f7fa0"]); b.rect(x, y, 3, 2, c); b.rect(x + 3 + (R() < .5 ? 1 : 0), y, 2, 2, mixc(c, "#1c1218", .2)); b.rect(x, y + 1, 5, 1, "#1c1218"); b.set(x, y, mixc(c, "#fff", .3)); } },
  { id: "caixa", k: "f", w: 7, h: 6, g: ["moradia", "comércio", "serviço", "subsolo"], wt: [4, 2, 1], draw(b, x, y, R) { b.rect(x, y, 7, 6, "#c8a070"); b.rect(x, y, 7, 1, "#e0bc8a"); b.rect(x, y + 5, 7, 1, "#8a6a40"); b.rect(x + 3, y, 1, 6, "#e8d8b0"); if (R() < .5) { b.rect(x + 1, y - 4, 5, 4, "#b48a58"); b.rect(x + 1, y - 4, 5, 1, "#d8b080"); b.rect(x + 3, y - 4, 1, 4, "#e8d8b0"); } b.set(x + 5, y + 3, "#2b2024"); b.set(x + 6, y + 3, "#2b2024"); } },
  { id: "livros", k: "f", w: 6, h: 5, g: ["moradia", "comércio"], wt: [2, 3, 3], draw(b, x, y, R) { let yy = y + 5; for (let k = 0; k < 3; k++) { yy -= 1 + (k % 2); const c = pick(R, ["#c8402c", "#4f7fa0", "#5f8a6a", "#e8c84c", "#8a5a3c"]); b.rect(x + (k % 2), yy, 5 - (k % 2), 1 + (k % 2), c); b.set(x + (k % 2), yy, mixc(c, "#fff", .3)); } } },
  { id: "jornal", k: "f", w: 7, h: 1, g: ["moradia", "comércio", "térreo"], wt: [4, 2, 0], wear: true, draw(b, x, y, R) { b.rect(x, y, 7, 1, "#e8e4d4"); b.set(x + 1, y, "#8a8478"); b.set(x + 3, y, "#8a8478"); b.set(x + 5, y, "#c8c0a8"); } },
  { id: "tapete", k: "f", w: 12, h: 2, g: ["moradia", "térreo"], wt: [1, 3, 3], draw(b, x, y, R) { const c = pick(R, ["#c8664a", "#4f7fa0", "#5f8a6a", "#c8a05c"]); b.rect(x, y, 12, 2, c); for (let i = 0; i < 12; i += 3) b.set(x + i, y, mixc(c, "#f2eee0", .45)); b.rect(x, y + 1, 12, 1, mixc(c, "#1c1218", .3)); } },
  { id: "bola", k: "f", w: 4, h: 4, g: ["moradia", "serviço"], wt: [2, 2, 1], draw(b, x, y, R) { const c = pick(R, ["#e8806a", "#e8c84c", "#4f7fa0"]); b.disc(x + 1, y + 1, 1, c); b.rect(x, y + 1, 4, 3, c); b.rect(x + 1, y, 2, 4, c); b.set(x + 1, y + 1, mixc(c, "#fff", .5)); b.rect(x, y + 3, 4, 1, mixc(c, "#1c1218", .35)); b.rect(x + 2, y + 1, 1, 3, mixc(c, "#f2eee0", .5)); } },
  { id: "balde", k: "f", w: 5, h: 8, g: ["serviço", "subsolo", "térreo", "comércio"], wt: [3, 3, 2], draw(b, x, y, R) { b.rect(x + 1, y + 1, 1, 7, "#8a6a40"); b.rect(x, y, 3, 1, "#e8e4d4"); b.rect(x + 2, y + 5, 3, 3, "#8a8a96"); b.rect(x + 2, y + 5, 3, 1, "#b0b0bc"); b.rect(x + 2, y + 7, 3, 1, "#5a5a66"); } },
  { id: "galao", k: "f", w: 4, h: 6, g: ["serviço", "subsolo", "comércio"], wt: [2, 3, 3], draw(b, x, y, R) { const c = pick(R, ["#4f7fa0", "#c8402c", "#e8c84c"]); b.rect(x, y + 1, 4, 5, c); b.rect(x + 1, y, 2, 1, mixc(c, "#1c1218", .4)); b.rect(x, y + 1, 4, 1, mixc(c, "#fff", .3)); b.rect(x + 3, y + 1, 1, 5, mixc(c, "#1c1218", .3)); b.rect(x + 1, y + 3, 2, 1, "#f2eee0"); } },
  { id: "extintor", k: "a", w: 3, h: 8, g: ["serviço", "subsolo", "térreo", "comércio"], wt: [2, 3, 3], draw(b, x, y) { b.rect(x, y + 1, 3, 7, "#c8402c"); b.rect(x + 1, y, 1, 1, "#2b2024"); b.set(x, y + 1, "#e8806a"); b.rect(x, y + 3, 3, 1, "#f2eee0"); b.set(x + 2, y + 2, "#2b2024"); b.set(x + 2, y + 7, mixc("#c8402c", "#1c1218", .4)); } },
  { id: "oleo", k: "f", w: 9, h: 2, g: ["serviço", "subsolo"], wt: [4, 2, 1], wear: true, draw(b, x, y, R) { for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const d = Math.hypot((i - 4) / 4.5, (j - .5) / 1.3); if (d < 1) { const c = b.get(x + i, y + j); if (c) b.set(x + i, y + j, mixc(c, "#14101a", .35)); } } } },
  { id: "sacola", k: "f", w: 5, h: 6, g: ["moradia", "comércio"], wt: [2, 3, 2], draw(b, x, y, R) { const c = pick(R, ["#c8a070", "#f2eee0", "#e8806a"]); b.rect(x, y + 1, 5, 5, c); b.rect(x, y + 1, 1, 5, mixc(c, "#fff", .3)); b.rect(x + 4, y + 1, 1, 5, mixc(c, "#1c1218", .3)); b.set(x + 1, y, "#5a4e44"); b.set(x + 3, y, "#5a4e44"); b.set(x + 2, y + 3, "#c8402c"); b.set(x + 1, y, "#5a4e44"); b.set(x + 3, y - 0, "#5a4e44"); b.set(x + 2, y + 0, "#5f8a6a"); } },
];

// áreas livres: pixels cuja cor é a da parede/chão em TODOS os quadros e fases
function livres(cs) {
  const w = cs[0].w, h = cs[0].h, ref = cs[0].b;
  const top = (y0, y1, cap) => { const hist = new Map(); for (let j = y0; j < y1; j++) for (let i = 0; i < w; i++) { const c = ref.d[j * w + i]; if (c) hist.set(c, (hist.get(c) || 0) + 1); } return [...hist].sort((a, b) => b[1] - a[1]).slice(0, cap).map((e) => e[0]); };
  const stories = h > 60 ? [0, 48] : [0];
  const wallC = new Set(), floorC = new Set();
  for (const oy of stories) { top(oy + 6, oy + 31, 3).forEach((c) => wallC.add(c)); top(oy + 35, oy + 40, 2).forEach((c) => floorC.add(c)); }
  const mk = (set) => { const m = new Uint8Array(w * h).fill(1); for (const c of cs) for (let k = 0; k < m.length; k++) if (!set.has(c.b.d[k])) m[k] = 0; return m; };
  return { w, h, stories, wall: mk(wallC), floor: mk(floorC) };
}
const _isFree = (m, W, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!m[(y + j) * W + x + i]) return false; return true; };
const _use = (m, W, x, y, w, h) => { for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < W) m[yy * W + xx] = 0; } };

function decorar(cs, o, v, nivel) {
  const A = cs[0], W = A.w, H = A.h;
  const R = _rng(_h(`${o.id}|${v}|${nivel}`));
  if (v > 0) { for (const c of cs) { recolor(c.b, v); } }
  const L = livres(cs), grp = o.group || "moradia";
  const pool = PROPS.filter((p) => p.g.includes(grp) && p.wt[nivel] > 0);
  const total = pool.reduce((s, p) => s + p.wt[nivel], 0);
  const paint = []; // (fn) aplicados a todos os quadros
  for (const oy of L.stories) {
    const n = Math.round(W / 14 + 1 + R() * 2);
    for (let t = 0, put = 0; t < 60 && put < n; t++) {
      let r = R() * total, p = pool[0]; for (const q of pool) { r -= q.wt[nivel]; if (r <= 0) { p = q; break; } }
      if (p.id === "varal" && paint.some((q) => q.p.id === "varal")) continue;
      let x = 1 + Math.floor(R() * (W - p.w - 2)), y;
      let side = 0;
      if (p.corner) { side = R() < .5 ? 0 : 1; x = side ? W - 1 - p.w : 1; y = oy + 2; }
      else if (p.k === "w") y = oy + 3 + Math.floor(R() * (33 - p.h - 4));
      else y = oy + 39 - p.h + 1 - Math.floor(R() * 2);
      if (y + p.h > oy + 40 || x + p.w > W) continue;
      const okW = p.k !== "f" && _isFree(L.wall, W, x, y, p.w, p.h), okF = p.k !== "w" && _isFree(L.floor, W, x, y, p.w, p.h);
      const okA = p.k === "a" && (_isFree(L.wall, W, x, y, p.w, Math.max(1, 33 + oy - y)) && _isFree(L.floor, W, x, Math.max(y, oy + 34), p.w, y + p.h - Math.max(y, oy + 34)));
      if (!(okW || okF || okA)) continue;
      if (p.k === "f" && p.id !== "tapete" && p.id !== "jornal" && !okF) continue;
      _use(L.wall, W, x, y, p.w, p.h); _use(L.floor, W, x, y, p.w, p.h);
      paint.push({ p, x, y, side, seed: Math.floor(R() * 1e9) }); put++;
    }
  }
  // sombra de teto e quinas (todas as salas), com dithering: separa as salas e dá fundo
  const sh = (b) => {
    for (const oy of L.stories) for (let j = 0; j < 40; j++) for (let i = 0; i < W; i++) {
      const c = b.d[(oy + j) * W + i]; if (!c) continue;
      const s = (j < 3 ? [.8, .5, .22][j] : 0) + (i < 3 ? [.6, .3, .1][i] : 0) + (i >= W - 2 ? [.12, .45][i - (W - 2)] : 0);
      if (s > 0 && bay(i, j) < Math.min(s, .9)) b.d[(oy + j) * W + i] = mixc(c, "#1c1218", .26);
    }
  };
  for (const c of cs) {
    for (const q of paint) q.p.draw(c.b, q.x, q.y, _rng(q.seed), null, nivel, q.side);
    sh(c.b);
    if (nivel === 0) { // poeira e arranhões no piso das salas mais simples
      const Rd = _rng(_h(o.id + v)); for (const oy of L.stories) for (let k = 0; k < W * 1.2; k++) { const x = Math.floor(Rd() * W), y = oy + 34 + Math.floor(Rd() * 6), q = c.b.get(x, y); if (q && L.floor[y * W + x] !== undefined) c.b.set(x, y, mixc(q, "#1c1218", .14)); }
    }
  }
  if (v & 1) for (const c of cs) flipBuf(c);
}
