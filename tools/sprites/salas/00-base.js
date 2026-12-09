// ===== P4: base das salas (dia/entardecer/noite, níveis, gente em loop) =====
// Cada sala é uma função draw(f, fase, nivel) -> Buf de (espaços*16) x 40 px.
//   f     quadro 0..7 (loops de 4 quadros rodam duas vezes; quem anda cruza a sala em 8)
//   fase  "dia" | "entardecer" | "noite"
//   nivel 0..2 (reforma/estrelas): 0 básica e meio improvisada, 1 arrumada, 2 refinada
// Tudo reutiliza o motor (Buf, person, light, outline, mixc). Sem anti-aliasing, sem imagem externa.
const FR = 8, PH = ["dia", "entardecer", "noite"], NIV = 3, RH = 40, CELLPX = 16;
const ROOMS = [], SHEETS = [];
const ramp = (c) => [mixc(c, "#ffffff", .3), c, mixc(c, "#1c1218", .38)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const bay = (i, j) => (BAYER[j & 3][i & 3] + .5) / 16;

// modo de luz: com = comércio (aceso de dia), res = moradia (acesa ao entardecer/noite), sub = subsolo (sempre artificial)
const AMB = {
  com: { dia: ["#7a6a58", .04], entardecer: ["#7a4a34", .24], noite: ["#2a2440", .46] },
  res: { dia: ["#4a4452", .30], entardecer: ["#6a4038", .22], noite: ["#2a2440", .34] },
  sub: { dia: ["#1e2a3a", .16], entardecer: ["#1e2a3a", .16], noite: ["#1e2a3a", .16] },
  lob: { dia: ["#7a6a58", .04], entardecer: ["#7a4a34", .20], noite: ["#3a3050", .30] },
  out: { dia: ["#7a6a58", .02], entardecer: ["#8a4a34", .20], noite: ["#2a2440", .46] },
};
const SKYLIGHT = { dia: "#d8eef0", entardecer: "#ffb070", noite: "#6a78c8" };

function ctxOf(w, h, fase, f, nivel, mode) {
  const c = { b: new Buf(w, h), w, h, fase, f, nivel, mode, lights: [], dia: fase === "dia", tarde: fase === "entardecer", noite: fase === "noite" };
  c.lit = (mode === "sub" || mode === "lob") ? true : mode === "com" ? fase !== "noite" : mode === "res" ? fase !== "dia" : true;
  c.lamp = (x, y, r1, r2, col, force) => { if (c.lit || force) c.lights.push({ x, y, r1, r2, col: col || "#ffd9a0" }); };
  c.window = (x, y, r1, r2) => { if (fase !== "noite") c.lights.push({ x, y, r1: r1 || 8, r2: r2 || 26, col: SKYLIGHT[fase] }); else c.lights.push({ x, y, r1: (r1 || 8) * .4, r2: (r2 || 26) * .5, col: SKYLIGHT.noite }); };
  return c;
}
function finish(c) {
  const [amb, k] = AMB[c.mode][c.fase];
  light(c.b, c.lights, amb, k);
  return c.b;
}
// registra uma sala. Cada sala é desenhada NV vezes (variantes, ver 05-variacao.js); `draw` abaixo devolve um quadro.
function sala(o) {
  const cells = o.cells, floors = o.floors || 1;
  const w = cells * CELLPX, h = floors === 2 ? 88 : RH;
  const nv = o.group === "obra" || o.var === false ? 1 : NV;
  const memo = new Map();
  // 24 quadros (3 fases x 8) de uma variante e nível, já com adereços, sombra e luz
  const nivelBufs = (v, nivel) => {
    const key = v + "|" + nivel; let r = memo.get(key); if (r) return r;
    VAR.v = v; VAR.id = o.id;
    const cs = [];
    for (const fase of PH) for (let f = 0; f < FR; f++) { const c = ctxOf(w, h, fase, f, nivel, o.mode); o.draw(c, f, fase, nivel); cs.push(c); }
    if (nv > 1) decorar(cs, o, v, nivel);
    r = cs.map(finish); memo.set(key, r); return r;
  };
  ROOMS.push({ id: o.id, label: o.label, cells, floors, w, h, group: o.group, note: o.note, variantes: nv,
    draw: (f, fase, nivel, v = 0) => nivelBufs(v, nivel)[PH.indexOf(fase) * FR + f] });
}

// ----- superfícies -----
function wall(b, x, y, w, h, c1, c2, pat) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let c = c1;
    if (pat === "stripe") c = (i % 6 < 3) ? c1 : c2;
    else if (pat === "dots") c = ((i + (j >> 1 & 1) * 3) % 6 == 0 && j % 4 == 1) ? c2 : c1;
    else if (pat === "tile") c = (i % 8 == 0 || j % 8 == 0) ? c2 : c1;
    else if (pat === "brick") { const row = j >> 1, off = row % 2 ? 3 : 0; c = (j % 2 == 1 || (i + off) % 6 == 0) ? c2 : c1; }
    else if (pat === "grain") { const hh = (Math.imul(i >> 1, 73856093) ^ Math.imul(j >> 1, 19349663)) >>> 0; c = (hh % 100) < 7 + 22 * Math.pow(j / Math.max(1, h), 3) ? c2 : c1; } // manchas em blocos de 2 px, mais sujas perto do chão
    else if (pat === "azul") c = ((i >> 2) + (j >> 2)) % 2 ? c1 : c2;
    b.set(x + i, y + j, c);
  }
}
function floor(b, x, y, w, h, c1, c2, pat) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let c = c1;
    if (pat === "wood") c = ((i + ((j >> 2) % 2 ? 6 : 0)) % 12 == 0 || j % 4 == 3) ? c2 : c1;
    else if (pat === "check") c = (((i >> 2) + (j >> 2)) % 2) ? c1 : c2;
    else if (pat === "tile") c = (i % 8 == 0 || j % 4 == 3) ? c2 : c1;
    else if (pat === "conc") { const hh = (Math.imul(i >> 1, 2654435761) ^ Math.imul(j, 40503)) >>> 0; c = (hh % 100) < 9 ? c2 : c1; }
    b.set(x + i, y + j, c);
  }
  b.rect(x, y, w, 1, mixc(c2, "#1c1218", .25));
}

// ----- janela com céu por fase (cidade ao fundo) -----
function win(c, x, y, w, h, o = {}) {
  const b = c.b, ph = c.fase, f = c.f, seed = o.seed || 0;
  const top = { dia: "#86bccb", entardecer: "#d9764f", noite: "#1c1d33" }[ph], bot = { dia: "#b8dde0", entardecer: "#f7b878", noite: "#2c2a4c" }[ph];
  const sil = { dia: "#8caab6", entardecer: "#8a4a4c", noite: "#14121f" }[ph], sil2 = { dia: "#a4bec6", entardecer: "#b2625a", noite: "#201c34" }[ph];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const t = j / h; let col = t < .4 ? top : t > .6 ? bot : (bay(i, j) < (t - .4) / .2 ? bot : top);
    b.set(x + i, y + j, col);
  }
  // prédios ao fundo (duas camadas)
  for (let i = 0; i < w; i++) {
    const h1 = 2 + ((i * 5 + seed * 3) % 9 < 4 ? 5 : 2) + ((i >> 2) * 3 + seed) % 4, h2 = 1 + ((i >> 1) * 7 + seed) % 4;
    for (let j = 0; j < h2; j++) b.set(x + i, y + h - 1 - j, sil2);
    for (let j = 0; j < Math.min(h1, h - 2); j++) if ((i + seed) % 7 > 1) b.set(x + i, y + h - 1 - j, sil);
  }
  if (ph === "noite") {
    for (let k = 0; k < 6; k++) { const sx = (k * 11 + seed * 5) % w, sy = (k * 7 + seed) % Math.max(2, (h >> 1) - 1); if ((k + (f >> 1)) % 5) b.set(x + sx, y + sy, "#cfd8e8"); }
    for (let i = 1; i < w - 1; i += 3) { const wy = y + h - 2 - ((i * 3 + seed) % 4); if (((i + f * (i % 2)) % 5) != 0 && b.get(x + i, wy) === sil) b.set(x + i, wy, "#ffd36b"); }
    if (w > 8) { b.rect(x + w - 5, y + 2, 3, 3, "#f3e2c4"); b.set(x + w - 4, y + 2, top); b.set(x + w - 5, y + 3, top); }
  } else if (ph === "entardecer") {
    if (w > 8) { b.rect(x + 2, y + h - 7, 4, 3, "#ffd36b"); b.rect(x + 3, y + h - 8, 2, 1, "#ffd36b"); }
  } else if (w > 10) { // pássaro
    const bx = x + 1 + ((f * 2 + seed * 3) % (w - 3)), by = y + 2 + (seed % 3); b.set(bx, by, "#3a4a56"); b.set(bx + 1, by + (f % 2 ? 0 : 1), "#3a4a56"); b.set(bx + 2, by, "#3a4a56");
  }
  const fr = o.frame || "#8a7a80";
  b.rect(x - 1, y - 1, w + 2, 1, fr); b.rect(x - 1, y + h, w + 2, 1, fr); b.rect(x - 1, y, 1, h, fr); b.rect(x + w, y, 1, h, fr);
  if (w > 8 && !o.nobar) { b.rect(x + (w >> 1), y, 1, h, fr); }
  if (h > 9 && !o.nobar) b.rect(x, y + (h >> 1) - 1, w, 1, mixc(fr, sil, .0));
  b.rect(x - 2, y + h + 1, w + 4, 1, mixc(fr, "#1c1218", .3));
  c.window(x + (w >> 1), y + (h >> 1), Math.max(5, w >> 1), w + 14);
  if (o.curtain) { const sw = (f >> 1) % 2; const cw = o.curtainW || 3; b.rect(x - 1, y - 2, cw + 1 + sw, h + 3, o.curtain); b.rect(x + w - cw + 1 - sw, y - 2, cw + 1 + sw, h + 3, o.curtain);
    for (let j = 0; j < h + 3; j += 3) { b.set(x - 1, y - 2 + j, mixc(o.curtain, "#1c1218", .3)); b.set(x + w, y - 2 + j, mixc(o.curtain, "#1c1218", .3)); }
    b.rect(x - 3, y - 3, w + 6, 1, "#4a3430"); }
}

// ----- decoração por nível (reforma) -----
function trim(c, y0 = 33) { // rodapé/moldura conforme o nível
  const b = c.b;
  if (c.nivel >= 1) b.rect(0, y0 - 1, c.w, 1, "#f2eee0");
  if (c.nivel >= 2) { b.rect(0, 2, c.w, 1, "#e0b860"); b.rect(0, 3, c.w, 1, "#a8803c"); b.rect(0, y0 - 2, c.w, 1, "#e0b860"); }
}
function bulb(c, x, y, nivel) { // lâmpada: nível 0 pelada no fio, 1 com cúpula, 2 pendente de latão
  const b = c.b, on = c.lit;
  b.rect(x, 0, 1, y, "#2b2024");
  if (nivel === 0) { b.rect(x - 1, y, 3, 3, on ? "#ffe9a8" : "#8a8070"); b.set(x, y, on ? "#fff6d0" : "#a89c88"); b.set(x, y + 3, "#d8a83c"); b.set(x + 1, y - 1, "#2b2024"); b.set(x + 3, y - 1, "#2b2024"); b.rect(x + 1, y - 2, 4, 1, "#2b2024"); /* fio solto */ }
  else if (nivel === 1) { b.rect(x - 3, y, 7, 3, "#f2eee0"); b.rect(x - 3, y, 7, 1, "#ffffff"); b.rect(x - 2, y + 3, 5, 1, on ? "#ffe9a8" : "#8a8070"); }
  else { b.rect(x - 4, y, 9, 2, "#e0b860"); b.rect(x - 4, y, 9, 1, "#ffe08a"); b.rect(x - 3, y + 2, 7, 3, on ? "#fff0b8" : "#a89c80"); b.rect(x - 3, y + 2, 1, 3, "#a8803c"); b.rect(x + 3, y + 2, 1, 3, "#a8803c"); b.set(x, y + 5, "#e0b860"); }
  c.lamp(x, y + 3, nivel === 2 ? 8 : 5, nivel === 2 ? 34 : 26, nivel === 2 ? "#ffe0a0" : "#ffd9a0");
}
function plant(b, x, fy, hgt, f, pot = "#c8663a", leaf = "#5f8a6a") { // vaso com folhas que balançam leve
  const lh = mixc(leaf, "#ffffff", .22), ld = mixc(leaf, "#1c1218", .35);
  b.rect(x, fy - 5, 6, 5, pot); b.rect(x, fy - 5, 6, 1, mixc(pot, "#fff", .25)); b.rect(x + 5, fy - 5, 1, 5, mixc(pot, "#1c1218", .3));
  const sw = (f >> 1) % 2;
  for (let k = 0; k < 4; k++) { const dx = [-3, -1, 2, 4][k], hh = hgt - (k % 2) * 3; b.line(x + 3, fy - 5, x + 3 + dx + (k % 2 ? sw : -sw), fy - 5 - hh, ld); b.rect(x + 2 + dx + (k % 2 ? sw : -sw), fy - 7 - hh, 3, 3, leaf); b.set(x + 2 + dx + (k % 2 ? sw : -sw), fy - 7 - hh, lh); b.set(x + 4 + dx + (k % 2 ? sw : -sw), fy - 5 - hh, ld); }
}
function picture(b, x, y, w, h, kind, nivel) { // quadro: moldura por nível
  const fr = nivel >= 2 ? ["#e0b860", "#a8803c"] : nivel === 1 ? ["#7a5436", "#4a3430"] : ["#cfc8b8", "#8a8478"];
  b.rect(x, y, w, h, fr[0]); b.rect(x, y + h - 1, w, 1, fr[1]); b.rect(x + w - 1, y, 1, h, fr[1]);
  const ix = x + 1, iy = y + 1, iw = w - 2, ih = h - 2;
  if (kind === "mar") { b.rect(ix, iy, iw, ih, "#9ac0c8"); b.rect(ix, iy + ih - 2, iw, 2, "#4f7fa0"); b.rect(ix + (iw >> 1), iy + 1, 1, ih - 3, "#f2eee0"); b.rect(ix + (iw >> 1) - 1, iy + ih - 3, 3, 1, "#c8663a"); }
  else if (kind === "sol") { b.rect(ix, iy, iw, ih, "#f0c878"); b.disc(ix + (iw >> 1), iy + (ih >> 1), Math.max(1, (Math.min(iw, ih) >> 1) - 1), "#c8664a"); }
  else if (kind === "pred") { b.rect(ix, iy, iw, ih, "#e8d8b0"); for (let i = 0; i < iw; i += 2) b.rect(ix + i, iy + 1 + (i * 3) % 3, 1, ih - 1 - (i * 3) % 3, i % 4 ? "#a8997f" : "#6d6354"); }
  else if (kind === "gato") { b.rect(ix, iy, iw, ih, "#cfe6e8"); b.rect(ix + 1, iy + ih - 3, iw - 2, 3, "#d89a5c"); b.set(ix + 1, iy + ih - 4, "#a8683a"); b.set(ix + iw - 2, iy + ih - 4, "#a8683a"); }
  else { b.rect(ix, iy, iw, ih, "#d8c8a0"); b.rect(ix + 1, iy + 1, iw - 2, ih - 2, "#c8664a"); }
}

// ----- gente (anônimos de cena; humor fica no ambiente) -----
const civ = (o) => { const t = ramp(o.top), p = ramp(o.pant); return Object.assign({ skin: 0, style: "short", hair: "#2b2024", top: t, pant: p, sleeve: t }, o, { top: t, pant: p, sleeve: o.sleeve ? ramp(o.sleeve) : t }); };
const GENTE = {
  escr1: civ({ skin: 1, style: "short", hair: "#1c1218", top: "#d8d4c8", pant: "#4a5668", glasses: true }),
  escr2: civ({ skin: 3, style: "bun", hair: "#5a3a2c", top: "#4f7fa0", pant: "#3a3a4a" }),
  escr3: civ({ skin: 2, style: "curly", hair: "#2b2024", top: "#c8664a", pant: "#2b2a3a", brow: true }),
  morad1: civ({ skin: 0, style: "short", hair: "#7a4a2c", top: "#6a9a7a", pant: "#5a5a6a" }),
  morad2: civ({ skin: 2, style: "bun", hair: "#1c1218", top: "#e8a0a0", pant: "#4a5a7a" }),
  morad3: civ({ skin: 1, style: "curly", hair: "#3a2a22", top: "#e8c060", pant: "#6a4a5a" }),
  idoso: civ({ skin: 3, style: "white", hair: "#e8e4e0", top: "#a8b4c0", pant: "#6a5a4a", glasses: true, mustache: true }),
  crianca: civ({ skin: 1, style: "short", hair: "#2b2024", top: "#e8742c", pant: "#4f7fa0" }),
  moco: civ({ skin: 0, style: "bald", hair: "#e8e4e0", top: "#6a8aaa", pant: "#3a4a5c", garment: "apron" }),
  macacao: civ({ skin: 2, style: "short", hair: "#2b2024", top: "#4f7fa0", pant: "#4f7fa0", hat: ["#f6f0e0", "#d8d0bc", "#a8a090"], belt: "#3a2a22" }),
  zelador: civ({ skin: 1, style: "short", hair: "#1c1218", top: "#7a8a6a", pant: "#5a5a50", mustache: true }),
  vigia: civ({ skin: 2, style: "short", hair: "#1c1218", top: "#3a4a6a", pant: "#2a3450", hat: ["#3a4a6a", "#2a3450", "#1c2438"] }),
  porteiro: civ({ skin: 3, style: "short", hair: "#8a8a96", top: "#9a3a3a", pant: "#3a3a4a", mustache: true, hat: ["#7a2a2a", "#9a3a3a", "#3a1a1a"] }),
  cuidadora: civ({ skin: 0, style: "bun", hair: "#a8602c", top: "#9ac8a0", pant: "#5a6a8a", garment: "apron" }),
  caixa: civ({ skin: 3, style: "short", hair: "#1c1218", top: "#c8a040", pant: "#4a4a5a", garment: "apron" }),
  jard: civ({ skin: 1, style: "short", hair: "#5a3a2c", top: "#8aa86a", pant: "#6a5a40", hat: ["#e8d098", "#c8a860", "#8a7438"] }),
  clientA: civ({ skin: 1, style: "curly", hair: "#3a2a22", top: "#e8a0a0", pant: "#4a5a7a", glasses: true }),
  clientB: civ({ skin: 0, style: "bald", hair: "#e8c8a0", top: "#7aa8c8", pant: "#5a4a40", mustache: true }),
  clientC: civ({ skin: 2, style: "bun", hair: "#2b2024", top: "#a8c870", pant: "#3a3a4a" }),
};
// poses extras (o objeto P vem do motor)
const _W = (f) => P.walk(f);
P.carry = (f) => Object.assign({}, _W(f), { aF: [3, 3, 6, 2], aB: [3, 3, 6, 2] });
P.sweep = (f) => ({ lean: 2, hd: [1, 1], aF: [3, 2, 5, [3, 4, 5, 4][f % 4]], aB: [2, 2, 4, [4, 5, 4, 3][f % 4]], lB: [0, 4, -1, 7], lF: [1, 4, 2, 7] });
P.stamp = (f) => ({ lean: 1, hd: [1, 0], aF: [3, [-4, -2, 2, -2][f % 4], 5, [-8, -4, 3, -4][f % 4]], aB: [-1, 3, -2, 6], lB: [0, 4, -1, 7], lF: [1, 4, 2, 7] });
P.water = (f) => ({ lean: 1, hd: [1, 0], aF: [3, 1, 6, 1 + (f % 2)], aB: [-1, 3, -2, 6], lB: [0, 4, -1, 7], lF: [1, 4, 2, 7], mouth: "smile" });
P.wave = (f) => ({ lean: 0, hd: [0, 0], aF: [3, -2, 4 + (f % 2) * 2, -8], aB: [-1, 3, -2, 6], lB: [0, 4, -1, 7], lF: [1, 4, 2, 7], mouth: "smile" });
P.lift = (f) => ({ lean: 0, hd: [0, 0], aF: [3, [0, -3, -5, -3][f % 4], 3, [1, -5, -9, -5][f % 4]], aB: [-1, 3, 1, [2, -3, -8, -3][f % 4]], lB: [0, 4, -2, 7], lF: [1, 4, 3, 7], mouth: "open" });
P.type = (f) => Object.assign(P.sit(f), { hd: [1, f % 2] });
P.watch = (f) => ({ hy: 19, lean: 0, hd: [1, f % 4 == 3 ? 1 : 0], aF: [3, 2, 5, 4], aB: [2, 3, 5, 5], lB: [4, 0, 4, 6], lF: [5, 0, 5, 6], mouth: f % 4 == 1 ? "open" : "flat" });
P.nap = (f) => ({ hy: 19, lean: 0, hd: [0, 2], eyes: "shut", aF: [2, 3, 3, 6], aB: [1, 3, 2, 6], lB: [4, 0, 4, 6], lF: [5, 0, 5, 6] });
P.look = (f) => Object.assign({}, P.stand(f), { eyes: "side", hd: [1, f % 2] });
// põe uma pessoa: x = centro, fy = chão (pés), flip = olha para a esquerda
function pessoa(b, st, pose, x, fy, flip) { const p = person(varGente(st), pose); b.blit(p, x - 11 + (flip ? 1 : 0), fy - 25, flip); }
// anda de xa a xb em n quadros (fica fora de quadro nas pontas se xa/xb forem negativos/largos)
function anda(c, st, xa, xb, fy, f, n = FR) { const t = (f % n) / (n - 1), x = Math.round(xa + (xb - xa) * t); pessoa(c.b, st, P.walk(f % 4), x, fy, xb < xa); }
// ----- objetos comuns -----
function zzz(b, x, y, f, col = "#cfd8e8") { for (let i = 0; i < 3; i++) { const k = (f + i * 2) % 6; b.set(x + i * 2, y - k, col); b.set(x + i * 2 + 1, y - k - 1, col); b.set(x + i * 2, y - k - 2, col); } }
function monitor(b, x, y, w, h, f, col = "#8fe0a0") { b.rect(x, y, w, h, "#3a3a46"); b.rect(x + 1, y + 1, w - 2, h - 2, "#1c2a2a"); for (let j = 0; j < h - 3; j += 2) { const l = 2 + ((f + j * 3) % (w - 4)); b.rect(x + 1, y + 1 + j, Math.min(l, w - 2), 1, col); } b.rect(x + (w >> 1) - 1, y + h, 3, 1, "#3a3a46"); }
function moeda(b, x, y, c = "#ffd36b") { b.rect(x, y, 2, 2, c); b.set(x, y, "#fff0b0"); }
function pombo(b, x, y, f, mode) { // pombo de lado, 8x6
  const c = "#8a8a9a", d = "#5a5a6a", bob = mode === "bica" ? (f % 4 < 2 ? 0 : 2) : 0;
  b.rect(x, y + 2, 6, 3, c); b.rect(x, y + 4, 6, 1, d); b.rect(x + 5, y + 1 + bob, 3, 3, "#9aa0b0"); b.set(x + 7, y + 2 + bob, "#e8a040"); b.set(x + 6, y + 2 + bob, "#1c1218"); b.set(x - 1, y + 3, d); b.set(x + 2, y + 5, "#e8a0a0"); b.set(x + 4, y + 5, "#e8a0a0");
  b.set(x + 5, y + 3 + bob, "#6aa88a");
}

// pessoa deitada sob cobertor (visão lateral), x/y = canto da cabeça; len = comprimento do cobertor
function deitado(b, x, y, f, o = {}) {
  const sk = SK[o.skin ?? 2], hr = o.hair || "#1c1218", cb = ramp(o.blanket || "#6a7a8c"), len = o.len || 11, br = (f >> 1) % 2;
  const t = new Buf(len + 12, 9);
  t.rect(0, 2, 5, 4, "#f2eee0"); t.rect(0, 2, 5, 1, "#ffffff");
  t.rect(1, 1, 5, 5, sk[1]); t.rect(1, 5, 5, 1, sk[2]); t.rect(1, 0, 5, 2, hr); t.set(1, 2, hr); t.set(3, 3, sk[2]); t.set(4, 3, sk[2]); t.rect(3, 5, 2, 1, "#7a3a30");
  t.rect(6, 2 + br, len, 4 - br, cb[1]); t.rect(6, 2 + br, len, 1, cb[0]); t.rect(6, 5, len, 1, cb[2]);
  t.rect(6 + len, 3, 3, 3, SK[o.skin ?? 2][1]); t.rect(6 + len, 5, 3, 1, SK[o.skin ?? 2][2]);
  t.outline(); b.blit(t, x, y);
  zzz(b, x + 4, y - 1, f);
}
// desenha uma "meia sala" de 40 px de altura dentro de uma sala alta (2 andares); oy = deslocamento vertical
function andar(c, oy, fn) {
  const k = Object.assign({}, c, { b: new Buf(c.w, 40), h: 40 });
  k.lights = { push: (l) => c.lights.push(Object.assign({}, l, { y: l.y + oy })) };
  k.lamp = (x, y, r1, r2, col, force) => { if (c.lit || force) c.lights.push({ x, y: y + oy, r1, r2, col: col || "#ffd9a0" }); };
  k.window = (x, y, r1, r2) => c.window(x, y + oy, r1, r2);
  fn(k); c.b.blit(k.b, 0, oy);
}
function cadeira(b, x, fy, flip, col = "#3a3a46") { const d = flip ? 1 : -1; b.rect(x + d * 4 - (flip ? 0 : 1), fy - 15, 2, 12, col); b.rect(x - 4, fy - 5, 9, 2, col); b.rect(x - 1, fy - 3, 2, 3, "#5a5a66"); b.rect(x - 3, fy - 1, 6, 1, "#5a5a66"); }
