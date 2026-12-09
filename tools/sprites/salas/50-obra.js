// ===== OBRAS (esqueleto do andar e sala em construção) e PEDREIROS anônimos =====
// nível da obra: 0 estrutura e tijolo, 1 reboco e pintura, 2 acabamento (piso, rodapé, esquadrias embrulhadas)
function obraCena(c, w, oy) {
  const b = c.b, n = c.nivel, f = c.f;
  wall(b, 0, 0, w, 33, "#b4aea6", "#a49e96", "grain"); floor(b, 0, 33, w, 7, "#8a8480", "#6a6460", "conc"); b.rect(0, 0, w, 1, "#6d6354");
  // vergalhões e pilares nas pontas
  for (const x of [0, w - 3]) { b.rect(x, 1, 3, 32, "#8a847c"); b.rect(x, 1, 1, 32, "#a8a29c"); for (let y = 3; y < 30; y += 6) b.set(x + 1, y, "#a8501c"); b.line(x + 1, 0, x + 1, 2, "#a8501c"); }
  // parede em andamento
  const wh = n === 0 ? 10 + (w >> 4) % 4 * 2 : 22, ww = Math.max(10, Math.round(w * .55));
  const col = n === 0 ? ["#a85a44", "#cfc4b0"] : n === 1 ? ["#e8d4a8", "#dcc698"] : ["#e8d4a8", "#dcc698"];
  if (w >= 24) { for (let y = 33 - wh; y < 33; y++) for (let x = 6; x < 6 + ww; x++) { const row = y >> 1, off = row % 2 ? 3 : 0; b.set(x, y, n === 0 ? ((y % 2 == 1 || (x + off) % 6 == 0) ? col[1] : col[0]) : (((x * 3 + y * 7) % 13 == 0) ? col[1] : col[0])); }
    if (n === 0) { b.rect(6, 33 - wh - 1, ww, 1, "#cfc4b0"); b.rect(6 + ww - 4, 33 - wh - 1, 4, 1, col[0]); } // fieira em andamento
    if (n === 1) { for (let y = 33 - wh; y < 33 - wh + 6; y++) for (let x = 6 + ww - 8; x < 6 + ww; x++) b.set(x, y, "#b4aea6"); b.rect(6 + ww - 8, 33 - wh + 6, 8, 1, "#f2eee0"); } // fita crepe + parte sem pintar
  }
  if (n === 2) { for (let y = 33; y < 40; y++) for (let x = 3; x < Math.max(8, w - 3); x++) { if (x < w * .65) b.set(x, y, ((x >> 3) + (y >> 2)) % 2 ? "#e8e0d0" : "#cfc4b0"); } b.rect(3, 32, Math.max(5, Math.round(w * .55)), 1, "#f2eee0"); }
  // porta instalada alta demais (humor da direção criativa) em obras largas
  if (w >= 56) { const dx = w - 24; b.rect(dx, 3, 17, 24, "#6a4228"); b.rect(dx + 1, 4, 15, 22, "#3f7a6a"); b.rect(dx + 1, 4, 15, 1, "#5a9a8a"); b.rect(dx + 3, 6, 5, 7, "#2f6256"); b.rect(dx + 9, 6, 5, 7, "#2f6256"); b.rect(dx + 3, 15, 5, 8, "#2f6256"); b.rect(dx + 9, 15, 5, 8, "#2f6256"); b.set(dx + 14, 14, "#d8b83c"); b.set(dx + 14, 15, "#d8b83c"); b.rect(dx, 27, 17, 1, "#4a2e1c"); for (let x = dx; x < dx + 17; x++) b.set(x, 28, x % 2 ? "#a49e96" : "#b4aea6"); b.rect(dx + 2, 28, 8, 5, "#8a8a96"); b.rect(dx + 2, 28, 8, 1, "#b0b0bc"); b.rect(dx + 4, 25, 6, 3, "#c8663a"); } // pilha de baldes como degrau
  // andaime
  if (w >= 32) { const ax = w >= 56 ? 6 + Math.round(ww) - 4 : w - 12; for (const x of [ax, ax + 9]) b.rect(x, 12, 1, 21, "#8a8a96"); for (const y of [14, 22, 30]) { b.rect(ax, y, 10, 1, "#8a8a96"); } b.rect(ax - 1, 20, 12, 2, "#a8803c"); b.rect(ax - 1, 20, 12, 1, "#c8a05c"); b.line(ax, 22, ax + 9, 30, "#8a8a96"); b.line(ax + 9, 22, ax, 30, "#8a8a96"); }
  // materiais
  b.rect(2, 28, 9, 5, "#c8bca0"); b.rect(2, 28, 9, 1, "#a89c80"); b.rect(4, 30, 5, 2, "#4f7fa0"); // saco de cimento
  if (w >= 40) { b.rect(w - 16, 31, 10, 3, "#4a6a8a"); b.rect(w - 16, 31, 10, 1, "#6a8aaa"); for (let i = 0; i < 3; i++) b.rect(w - 14 + i * 3, 29, 3, 2, "#a85a44"); b.disc(w - 15, 36, 2, "#2b2024"); b.set(w - 15, 36, "#8a8a96"); } // carrinho de mão
  if (n === 1) { b.rect(w - 30 > 4 ? w - 30 : 4, 32, 5, 4, "#e8e4e0"); b.rect(w - 30 > 4 ? w - 30 : 4, 32, 5, 1, "#c8402c"); } // lata de tinta
  if (n === 2) { b.rect(w >> 1, 4, 10, 18, "#cfe6e8"); b.rect(w >> 1, 4, 10, 1, "#ffffff"); for (let j = 0; j < 16; j += 3) b.set((w >> 1) + 2 + (j % 5), 6 + j, "#ffffff"); } // esquadria embrulhada em plástico
  b.rect(Math.max(4, w - 22), 36, 8, 2, "#e8b83c"); b.set(Math.max(4, w - 22) + 3, 36, "#cfe6e8"); // nível de bolha no chão
  // lâmpada pendurada (acesa de noite também)
  b.rect(w >> 1, 0, 1, 6, "#2b2024"); b.rect((w >> 1) - 1, 6, 3, 3, "#ffe9a8"); b.rect((w >> 1) - 1, 6, 3, 1, "#fff6d0"); b.set(w >> 1, 9, "#d8a83c");
  c.lights.push({ x: w >> 1, y: 8, r1: 10, r2: 34, col: "#ffe0a0" });
  // pedreiros anônimos
  const nW = w >= 120 ? 4 : w >= 56 ? 2 : w >= 28 ? 1 : 1, spots = w >= 120 ? [12, 44, 78, 112] : w >= 56 ? [14, Math.round(w * .55)] : [Math.round(w * .5)];
  for (let i = 0; i < nW; i++) {
    const x = Math.min(w - 8, spots[i]), wk = WORKER[i % 3];
    if (c.dia) { const kinds = [["trowel", f % 4], ["measure", f % 2], ["carry", f % 4], ["trowel", (f + 1) % 4]], k = kinds[(i + n) % 4]; if (k[0] === "carry") anda(c, wk, Math.max(8, x - 12), Math.min(w - 10, x + 14), 37, f); else pessoa(b, wk, P[k[0]](k[1]), x, 33 + (i % 2) * 3, false); if (k[0] === "measure") b.rect(x + 8, 14 + (i % 2), [3, 5][f % 2], 1, "#e8b83c"); }
    else if (c.tarde) { anda(c, wk, Math.max(8, x - 6), w + 20, 36 + (i % 2) * 2, (f + i * 2) % 8); }
  }
  if (c.noite) { for (let i = 0; i < 3; i++) { const mx = (w >> 1) + 3 + Math.round(Math.cos(f / 2 + i * 2) * (5 + i)), my = 7 + Math.round(Math.sin(f / 2 + i * 2.7) * 4); b.set(mx, my, "#f2eee0"); } } // mariposas na lâmpada
}
const OBRAS = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [12, 1], [4, 2]];
for (const [cells, floors] of OBRAS) {
  const id = floors === 2 ? "obra_alta" : "obra" + cells;
  sala({ id, label: floors === 2 ? "Obra alta (4×2)" : "Obra de " + cells + (cells === 1 ? " espaço" : " espaços"), cells, floors, group: "obra", mode: "out",
    note: (cells === 12 ? "Esqueleto de um andar inteiro (12 espaços). " : "") + "Níveis: 0 estrutura e tijolo, 1 reboco e pintura, 2 acabamento com piso e esquadria embrulhada. De dia os pedreiros anônimos trabalham, ao entardecer vão embora e de noite só a lâmpada acesa com mariposas fica. A porta no prumo, a um metro do chão, aparece nas obras largas.",
    draw(c) {
      c.lit = true;
      if (floors === 2) { andar(c, 0, (k) => { k.lit = true; obraCena(k, cells * 16, 0); }); c.b.rect(0, 40, cells * 16, 8, "#9a9490"); c.b.rect(0, 45, cells * 16, 3, "#6a6460"); c.b.rect(0, 40, cells * 16, 1, "#b4aea6"); andar(c, 48, (k) => { k.lit = true; obraCena(k, cells * 16, 0); }); }
      else obraCena(c, cells * 16, 0);
    } });
}

// ---------------- folha de animação dos pedreiros ----------------
const OFICIOS = [["andar", "walk", 4], ["rebocar", "trowel", 4], ["medir", "measure", 2], ["carregar", "carry", 4], ["erguer", "lift", 4], ["celular", "phone", 2]];
SHEETS.push({ id: "pedreiros", label: "Pedreiros (anônimos)", w: 26, h: 32, cols: 4, rows: OFICIOS.length * 3,
  note: "Seis ofícios × 3 pedreiros (capacete amarelo, branco e amarelo de pele diferente). 4 colunas = quadros; ofícios com 2 quadros repetem. Ordem das linhas: ofício*3 + pedreiro. Sem nome, fala ou mania.",
  draw() { const out = []; OFICIOS.forEach(([nome, pose, nq]) => WORKER.forEach((wk) => { for (let q = 0; q < 4; q++) out.push(person(wk, P[pose](q % nq))); })); return out; } });
