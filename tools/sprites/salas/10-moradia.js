// ===== MORADIA: kitinete (1), apartamento (2), casa família (5), apto grande (4x2 andares) =====
const WALLS = [["#cdbfa8", "#bfb09a", "grain"], ["#e8d4a8", "#dcc698", "stripe"], ["#b8c8b0", "#a8b8a0", "dots"]];
const FLOORS = [["#9a8a78", "#8a7a6a", "conc"], ["#b88a5c", "#9a6e44", "wood"], ["#8a5a3c", "#6a4228", "wood"]];
function interior(c, h) { // parede + piso + rodapé por nível
  const n = c.nivel, W = WALLS[n], F = FLOORS[n], fy = (h || 33);
  wall(c.b, 0, 0, c.w, fy, W[0], W[1], W[2]); floor(c.b, 0, fy, c.w, 40 - fy, F[0], F[1], F[2]); trim(c, fy);
  c.b.rect(0, 0, c.w, 1, "#6d6354");
}
function luzinhas(c, x0, x1, y) { // varal de luzinhas (nível 2): acendem à noite
  const b = c.b; for (let x = x0; x <= x1; x += 4) { const yy = y + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 2), on = c.lit, col = ["#ffd36b", "#e8806a", "#8ae8c0", "#ffd36b"][((x >> 2) + (c.f >> 1)) % 4]; b.set(x, yy, "#2b2024"); b.set(x, yy + 1, on ? col : "#6a5a50"); if (on) c.lights.push({ x, y: yy + 1, r1: 1, r2: 7, col }); }
}
function tvTubo(c, x, y, w, h, kind, f) { // tela da TV por situação
  const b = c.b; b.rect(x, y, w, h, "#3a3a46"); b.rect(x, y, w, 1, "#5a5a66");
  const sx = x + 1, sy = y + 1, sw = w - 2, sh = h - 2;
  if (kind === "off") { b.rect(sx, sy, sw, sh, "#2a2e34"); b.rect(sx, sy, 2, 1, "#4a5058"); return; }
  if (kind === "barras") { const cs = ["#f2eee0", "#e8c84c", "#4fc8c8", "#5ac85a", "#c85ac8", "#c84a4a", "#4a4ac8"]; for (let i = 0; i < sw; i++) b.rect(sx + i, sy, 1, sh, cs[Math.floor(i * 7 / sw)]); b.rect(sx, sy + sh - 2, sw, 2, "#1c1218"); if ((f >> 1) % 2) b.rect(sx, sy + ((f * 2) % sh), sw, 1, "#ffffffaa".slice(0, 7)); c.lamp(x + (w >> 1), y + (h >> 1), 3, 22, "#9ac8e8"); return; }
  const cols = [["#6aa8e8", "#e8c060"], ["#e8806a", "#6a8ae8"], ["#8ae8c0", "#e86a8a"], ["#a8a0f0", "#e8e8a0"]][f % 4];
  b.rect(sx, sy, sw, sh, cols[0]); b.rect(sx, sy + sh - 3, sw, 3, cols[1]);
  const px = sx + 2 + ((f * 2) % Math.max(1, sw - 5)); b.rect(px, sy + 1, 2, 3, "#2b2024"); b.set(px, sy + 1, "#f6d8bc"); // bonequinho andando na novela
  c.lamp(x + (w >> 1), y + (h >> 1), 3, 26, cols[0]);
}
function gatoCochilo(c, x, y, mode) { cat(c.b, x, y, c.f, mode || "sleep"); }

// ---------------- KITINETE (16 px): tudo empilhado ----------------
sala({ id: "kitinete", label: "Kitinete", cells: 1, group: "moradia", mode: "res",
  note: "1 espaço. Cama em jirau, geladeirinha-escrivaninha e sapato pendurado na escada. De dia vazia (só o gato), ao entardecer o morador trabalha no notebook em cima da geladeira, de noite dorme no jirau.",
  draw(c, f, fase, n) {
    const b = c.b; interior(c);
    // janelinha por baixo do jirau
    win(c, 11, 15, 4, 8, { frame: "#6d6354", curtain: n >= 1 ? "#c8664a" : null, curtainW: 1, nobar: true, seed: 3 });
    // jirau (cama suspensa)
    b.rect(0, 11, 16, 2, "#8a7a68"); b.rect(0, 11, 16, 1, "#a89a84"); b.rect(0, 13, 16, 1, "#5a4e44");
    const lc = [["#8a8a96", "#a8a8b4"], ["#c8664a", "#e08a6a"], ["#4f7fa0", "#e0b860"]][n];
    b.rect(3, 7, 13, 4, lc[0]); b.rect(3, 7, 13, 1, mixc(lc[0], "#ffffff", .3)); b.rect(3, 10, 13, 1, mixc(lc[0], "#1c1218", .3));
    if (n >= 1) for (let i = 4; i < 14; i += 3) b.rect(i, 8, 1, 2, lc[1]);
    b.rect(13, 5, 3, 3, "#f2eee0"); b.rect(13, 5, 3, 1, "#ffffff"); // travesseiro
    if (n === 2) luzinhas(c, 0, 15, 2);
    if (n < 2) bulb(c, 8, 14 - 1, 0); // fio com lâmpada pelada (nível 0 e 1: só no 0)
    // escada de mão com um tênis só
    b.rect(0, 13, 1, 20, "#6a4a38"); b.rect(3, 13, 1, 20, "#6a4a38");
    for (let y = 16; y < 33; y += 4) b.rect(1, y, 2, 1, "#8a6a50");
    b.rect(1, 20, 3, 2, "#e8e4e0"); b.rect(1, 22, 3, 1, "#c8402c"); b.set(2, 19, "#e8e4e0");
    // geladeirinha + panela + notebook
    b.rect(5, 22, 5, 11, "#e8e4e0"); b.rect(5, 22, 5, 1, "#ffffff"); b.rect(9, 22, 1, 11, "#b8b4ac"); b.rect(5, 27, 5, 1, "#a8a49c"); b.rect(8, 23, 1, 3, "#8a8a96"); b.rect(8, 29, 1, 3, "#8a8a96");
    b.rect(6, 24, 2, 2, "#c8664a"); b.set(6, 29, "#4f7fa0");
    b.rect(5, 20, 5, 2, "#7a7a86"); // notebook/pano sobre a geladeira
    if (!c.dia) { b.rect(6, 17, 4, 3, "#3a3a46"); b.rect(7, 18, 2, 1, c.lit ? "#8fe0a0" : "#1c2a2a"); }
    if (c.dia) { b.rect(6, 17, 4, 3, "#3a3a46"); b.rect(7, 18, 2, 1, "#1c2a2a"); }
    // vaso grande que ocupa meia janela
    plant(b, 10, 33, 8, f, "#c8664a", "#5f8a6a");
    if (n >= 1) picture(b, 5, 15, 5, 5, "sol", n);
    // gente
    if (c.dia) { cat(b, 4, 0 + 1, f, "sleep", "#d89a5c", "#a8683a"); b.rect(3, 6, 1, 1, "#d89a5c"); }
    else if (c.tarde) { pessoa(b, GENTE.morad1, P.type(f % 4), 10, 33); monitor(b, 6, 17, 4, 3, f); }
    else deitado(b, 3, 5, f, { skin: 1, hair: "#7a4a2c", blanket: n === 0 ? "#8a8a96" : n === 1 ? "#c8664a" : "#4f7fa0", len: 6 });
  } });

// ---------------- APARTAMENTO (32 px): poltrona + TV ----------------
sala({ id: "apto", label: "Apartamento", cells: 2, group: "moradia", mode: "res",
  note: "2 espaços. De dia só o gato na janela; ao entardecer o morador assiste à novela; de noite dorme na poltrona e a TV passa a imagem de teste. Nível 0 tem TV de tubo em cima de caixas; nível 2 tem TV na parede e luzinhas.",
  draw(c, f, fase, n) {
    const b = c.b; interior(c);
    win(c, 18, 5, 11, 15, { curtain: n === 0 ? "#a8603c" : n === 1 ? "#c8664a" : "#4f7fa0", seed: 1 });
    if (n >= 1) { b.rect(17, 21, 13, 1, "#7a5436"); } else { b.rect(17, 21, 13, 1, "#8a7a68"); }
    // sofá poltrona em perfil, virada para a TV (esquerda)
    const sc = [["#7a3a44", "#9a4a54", "#5a2a34"], ["#4f7fa0", "#6a9ac0", "#3a6080"], ["#c8a05c", "#e8c47c", "#8a6a34"]][n];
    // tapete
    if (n >= 1) { for (let x = 3; x < 28; x++) for (let y = 34; y < 39; y++) b.set(x, y, (x + y) % 5 ? (n === 1 ? "#8a3f33" : "#3a5a50") : (n === 1 ? "#a8603c" : "#6a8a70")); b.rect(3, 34, 25, 1, "#c8a05c"); b.rect(3, 38, 25, 1, "#c8a05c"); }
    // TV
    if (n === 0) { b.rect(1, 25, 12, 8, "#8a6a40"); b.rect(1, 25, 12, 1, "#a88a58"); b.rect(2, 28, 10, 1, "#6a4a28"); b.rect(1, 29, 12, 4, "#7a5a30"); b.rect(1, 29, 12, 1, "#a88a58"); b.rect(6, 29, 1, 4, "#5a3a20"); }
    else if (n === 1) { b.rect(2, 27, 12, 6, "#5a3a2c"); b.rect(2, 27, 12, 1, "#8a5a3c"); b.rect(3, 33, 1, 1, "#4a2e22"); b.rect(12, 33, 1, 1, "#4a2e22"); plant(b, 15, 33, 5, f, "#d8d0bc", "#5f8a6a"); }
    else { b.rect(2, 30, 12, 2, "#3a2e36"); b.rect(2, 30, 12, 1, "#5a4a52"); }
    const tvk = c.dia ? "off" : c.tarde ? "novela" : "barras";
    if (n === 0) tvTubo(c, 3, 17, 9, 8, tvk, f);
    else if (n === 1) tvTubo(c, 3, 18, 10, 9, tvk, f);
    else { tvTubo(c, 1, 8, 15, 10, tvk, f); b.rect(1, 18, 15, 1, "#2a2a34"); picture(b, 2, 21, 5, 5, "pred", n); }
    if (n === 0) b.rect(5, 11, 5, 1, "#2b2024"), b.rect(6, 12, 1, 5, "#2b2024"), b.rect(8, 12, 1, 5, "#8a8a96"); // antena de palito de alumínio
    // poltrona (costas à direita)
    b.rect(18, 24, 12, 10, sc[0]); b.rect(18, 24, 12, 2, sc[1]); b.rect(26, 15, 5, 19, sc[0]); b.rect(26, 15, 5, 2, sc[1]); b.rect(26, 15, 1, 19, sc[2]); b.rect(18, 31, 12, 3, sc[2]); b.rect(17, 27, 3, 7, sc[2]); b.rect(17, 27, 3, 1, sc[1]);
    b.rect(19, 34, 2, 2, "#4a2e22"); b.rect(28, 34, 2, 2, "#4a2e22");
    if (n === 0) { b.rect(21, 26, 5, 1, "#c8c4c0"); b.rect(22, 25, 3, 1, "#c8c4c0"); } // fita crepe remendando
    // detalhe: meia listrada pendurada no braço da poltrona e o controle remoto esquecido no assento
    b.rect(17, 28, 2, 4, "#f2eee0"); b.set(17, 29, "#c8402c"); b.set(18, 31, "#c8402c"); b.rect(17, 31, 3, 1, "#d8d0bc"); b.rect(22, 29 + 0, 3, 1, "#2b2024"); b.set(23, 29, "#c8402c");
    if (n === 2) { b.rect(7, 4, 5, 1, "#e0b860"); b.set(9, 5, "#e0b860"); b.rect(20, 5 - 0, 0, 0, "#000"); luzinhas(c, 2, 16, 3); }
    if (n >= 1) bulb(c, 5, 6, n === 1 ? 1 : 2);
    else bulb(c, 7, 6, 0);
    // gente
    if (c.dia) { cat(b, 19, 12, f, "sleep", "#8a8a96", "#5a5a66"); b.rect(18, 22, 11, 1, mixc(sc[2], "#1c1218", .2)); }
    else if (c.tarde) { pessoa(b, GENTE.morad2, P.watch(f % 4), 23, 34, true); b.rect(8, 33, 3, 1, "#e8c48c"); }
    else { pessoa(b, GENTE.morad3, P.nap(f % 4), 23, 34, true); zzz(b, 21, 12, f); b.rect(19, 25, 11, 6, "#6a8aa0"); b.rect(19, 25, 11, 1, "#8aaac0"); b.rect(19, 30, 11, 1, "#4a6a80"); }
  } });

// ---------------- CASA FAMÍLIA (80 px): cozinha, mesa, TV ----------------
sala({ id: "familia", label: "Casa família", cells: 5, group: "moradia", mode: "res",
  note: "5 espaços. Cozinha, mesa de jantar e sala de TV. Ao entardecer: panela fervendo, lição de casa e vovô na novela. De noite o vovô cochila e alguém assalta a geladeira aberta, vigiado pelo cachorro.",
  draw(c, f, fase, n) {
    const b = c.b; interior(c);
    // cozinha: azulejo atrás da bancada por nível
    if (n >= 1) wall(b, 10, 16, 17, 17, n === 1 ? "#f2eee0" : "#4f7fa0", n === 1 ? "#d8d0bc" : "#9ac0d8", n === 1 ? "tile" : "azul");
    // mancha de molho no teto (nível 0)
    if (n === 0) { b.rect(16, 1, 4, 2, "#c8402c"); b.rect(17, 3, 2, 1, "#c8402c"); b.set(17, 4, "#c8402c"); }
    // armários altos
    const cab = [["#8a6a50", "#a8886a"], ["#d8d0bc", "#f2eee0"], ["#3a6a5a", "#5a8a7a"]][n];
    b.rect(12, 5, 15, 9, cab[0]); b.rect(12, 5, 15, 1, cab[1]); b.rect(19, 5, 1, 9, mixc(cab[0], "#1c1218", .3)); b.rect(18, 9, 1, 2, "#e0b860"); b.rect(20, 9, 1, 2, "#e0b860"); b.rect(12, 13, 15, 1, mixc(cab[0], "#1c1218", .35));
    // bancada + fogão
    b.rect(10, 24, 17, 9, cab[0]); b.rect(10, 23, 17, 1, n === 2 ? "#e8e4e0" : "#b8b0a0"); b.rect(10, 24, 17, 1, "#8a8478"); b.rect(10, 32, 17, 1, mixc(cab[0], "#1c1218", .4));
    for (const x of [12, 19]) { b.rect(x, 26, 6, 5, mixc(cab[0], "#1c1218", .15)); b.rect(x + 2, 28, 2, 1, "#e0b860"); }
    b.rect(12, 21, 6, 2, "#2a2a32"); b.rect(12, 21, 6, 1, "#4a4a56"); // chapa do fogão
    // panela com tampa pulando
    const lid = (f % 4 === 1 || f % 4 === 3) ? 1 : 0;
    b.rect(13, 17, 8, 5, "#8a8a96"); b.rect(13, 17, 8, 1, "#b0b0bc"); b.rect(13, 21, 8, 1, "#5a5a66"); b.rect(12, 18, 1, 2, "#5a5a66"); b.rect(21, 18, 1, 2, "#5a5a66");
    b.rect(13, 16 - lid, 8, 1, "#b0b0bc"); b.set(16, 15 - lid, "#e0b860"); b.set(17, 15 - lid, "#e0b860");
    if (!c.dia) { steam(b, 15, 13 - lid, f, "#e8e4e0"); steam(b, 19, 14 - lid, f + 2, "#e8e4e0"); }
    // geladeira com desenhos de criança
    b.rect(1, 7, 9, 26, "#e8e4e0"); b.rect(1, 7, 9, 1, "#ffffff"); b.rect(9, 7, 1, 26, "#b8b4ac"); b.rect(1, 17, 9, 1, "#a8a49c"); b.rect(7, 10, 1, 5, "#8a8a96"); b.rect(7, 20, 1, 6, "#8a8a96");
    b.rect(2, 9, 4, 4, "#e8c84c"); b.rect(3, 10, 2, 2, "#c8664a"); b.rect(3, 19, 4, 3, "#4fc8c8"); b.rect(4, 20, 1, 2, "#2b2024"); b.rect(2, 24, 3, 3, "#c85ac8"); b.set(3, 25, "#fff");
    // janela sobre a mesa
    win(c, 34, 6, 12, 14, { curtain: n === 0 ? null : n === 1 ? "#e8c060" : "#c8664a", curtainW: 2, seed: 5 });
    // mesa
    b.rect(30, 27, 22, 2, n === 2 ? "#c8a878" : "#a8803c"); b.rect(30, 27, 22, 1, n === 2 ? "#e8d0a0" : "#d8a85c"); b.rect(32, 29, 2, 4, "#6a4228"); b.rect(48, 29, 2, 4, "#6a4228");
    if (n >= 1) { b.rect(33, 26, 16, 1, "#f2eee0"); b.rect(33, 26, 2, 1, "#c8664a"); b.rect(46, 26, 2, 1, "#c8664a"); }
    b.rect(39, 24, 4, 3, "#e8e4e0"); b.rect(39, 24, 4, 1, "#ffffff"); b.rect(40, 22, 2, 2, n === 2 ? "#e8806a" : "#5f8a6a"); // fruteira/vaso
    b.rect(30, 30, 1, 3, "#6a4228"); b.rect(51, 30, 1, 3, "#6a4228");
    // sala de TV
    wall(b, 55, 33, 25, 7, n === 0 ? "#7a4a3a" : n === 1 ? "#8a3f33" : "#3a5a50", n === 0 ? "#6a3a2c" : n === 1 ? "#a8603c" : "#6a8a70", n === 0 ? "grain" : "check"); floor(b, 55, 35, 25, 5, n === 0 ? "#7a4a3a" : n === 1 ? "#8a3f33" : "#3a5a50", n === 0 ? "#6a3a2c" : n === 1 ? "#a8603c" : "#6a8a70", "check");
    b.rect(55, 33, 25, 2, "#c8a05c");
    const tvk = c.dia ? "off" : c.tarde ? "novela" : "barras";
    if (n < 2) { b.rect(57, 24, 14, 9, "#6a4228"); b.rect(57, 24, 14, 1, "#8a5a3c"); tvTubo(c, 58, 13, 12, 10, tvk, f); } else { tvTubo(c, 56, 8, 18, 12, tvk, f); b.rect(57, 28, 16, 5, "#3a2e36"); b.rect(57, 28, 16, 1, "#5a4a52"); }
    // quadro da família torto (escadinha de pixels)
    b.rect(28, 5, 5, 1, "#6a4a38"); b.rect(28, 6, 5, 5, n === 2 ? "#e0b860" : "#7a5436"); b.rect(29, 7, 3, 3, "#d8c8a0"); b.set(30, 8, "#2b2024"); b.set(30, 6, "#6a4a38"); b.set(32, 5, "#7a5436"); b.set(33, 5, "#7a5436");
    // poltrona do vovô (perfil)
    const sc = [["#7a3a44", "#9a4a54", "#5a2a34"], ["#4f7fa0", "#6a9ac0", "#3a6080"], ["#c8a05c", "#e8c47c", "#8a6a34"]][n];
    b.rect(63, 24, 12, 10, sc[0]); b.rect(63, 24, 12, 2, sc[1]); b.rect(72, 14, 6, 20, sc[0]); b.rect(72, 14, 6, 2, sc[1]); b.rect(72, 14, 1, 20, sc[2]); b.rect(63, 31, 12, 3, sc[2]); b.rect(62, 27, 3, 7, sc[2]); b.rect(62, 27, 3, 1, sc[1]);
    if (n >= 1) plant(b, 76, 33, 6, f, "#d8d0bc", "#5f8a6a");
    // luz
    if (n === 0) bulb(c, 40, 6, 0); else bulb(c, 40, 4, n);
    if (n === 2) luzinhas(c, 56, 78, 3);
    // gente e bichos
    if (c.dia) { cat(b, 2, 0 - 1, f, "sleep"); b.rect(3, 6, 1, 1, "#d89a5c"); /* gato em cima da geladeira */ b.rect(66, 36, 8, 2, "#8a6a50"); /* cachorro dormindo */ b.rect(66, 34, 7, 3, "#c8a070"); b.rect(72, 34, 3, 3, "#b88a58"); b.set(73, 35, "#1c1218"); b.set(74, 33, "#7a5a3c"); b.set(65, 35, "#c8a070"); }
    else if (c.tarde) {
      pessoa(b, GENTE.morad2, P.knead(f % 4), 20, 33, false); pessoa(b, GENTE.crianca, P.type(f % 4), 40, 33, true);
      b.rect(41, 24, 6, 3, "#f2eee0"); b.rect(42, 23, 4, 1, "#3a3a46"); // caderno
      pessoa(b, GENTE.idoso, P.watch(f % 4), 68, 34, true);
      b.rect(58, 34, 6, 3, "#c8a070"); b.rect(62, 33, 3, 3, "#b88a58"); b.set(63, 34, "#1c1218"); b.set((f % 4 < 2) ? 57 : 58, 34, "#c8a070"); // cachorro abanando o rabo
    } else {
      // geladeira aberta (assalto noturno)
      b.rect(10, 7, 3, 26, "#d8d4cc"); b.rect(2, 8, 7, 24, "#fff8e0"); b.rect(2, 14, 7, 1, "#c8c0a8"); b.rect(2, 22, 7, 1, "#c8c0a8"); b.rect(3, 16, 3, 3, "#c8402c"); b.rect(3, 24, 4, 4, "#e8c060");
      c.lights.push({ x: 8, y: 20, r1: 6, r2: 30, col: "#e8f4ff" });
      pessoa(b, GENTE.crianca, P.look(f % 4), 16, 34, true); b.rect(13, 27, 3, 2, "#e8c060");
      pessoa(b, GENTE.idoso, P.nap(f % 4), 68, 34, true); zzz(b, 66, 12, f);
      b.rect(56, 36, 6, 2, "#8a6a50"); b.rect(56, 34, 6, 3, "#c8a070"); b.rect(60, 33, 3, 3, "#b88a58"); b.set(61, 34, "#1c1218"); b.set(61, 35 - (f % 4 < 2 ? 0 : 0), "#e8e4e0"); // cachorro de olho aberto
    }
  } });

// ---------------- APTO GRANDE 4x2 (64x88): quartos em cima, sala embaixo, escada interna ----------------
sala({ id: "apto_grande", label: "Apto grande (4×2)", cells: 4, floors: 2, group: "moradia", mode: "res",
  note: "4 espaços em 2 andares, escada interna. Em cima o beliche e a cama de casal; embaixo sala e cozinha com um robô aspirador. Ao entardecer a família chega; de noite todo mundo dorme e só o robô trabalha.",
  draw(c, f, fase, n) {
    const W = WALLS[n], F = FLOORS[n], b = c.b;
    // ----- andar de cima: quartos -----
    andar(c, 0, (k) => {
      const kb = k.b; interior(k);
      win(k, 49, 8, 11, 14, { curtain: n === 2 ? "#4f7fa0" : "#c8664a", curtainW: 2, seed: 9 });
      // beliche
      const bc = [["#8a6a50", "#c8664a"], ["#a8803c", "#4f7fa0"], ["#e8e4e0", "#e0b860"]][n];
      kb.rect(2, 8, 2, 25, bc[0]); kb.rect(20, 8, 2, 25, bc[0]); kb.rect(2, 12, 20, 2, bc[0]); kb.rect(2, 24, 20, 2, bc[0]);
      kb.rect(4, 9, 16, 3, bc[1]); kb.rect(4, 9, 16, 1, mixc(bc[1], "#fff", .3)); kb.rect(4, 21, 16, 3, mixc(bc[1], "#ffffff", .1)); kb.rect(4, 21, 16, 1, mixc(bc[1], "#fff", .35));
      kb.rect(4, 6, 3, 3, "#f2eee0"); kb.rect(4, 18, 3, 3, "#f2eee0");
      kb.rect(22, 11, 1, 22, "#8a7a68"); for (let y = 13; y < 33; y += 4) kb.rect(21, y, 2, 1, "#a89a84"); // escadinha
      // cama de casal
      kb.rect(30, 24, 18, 9, "#6a4228"); kb.rect(30, 24, 18, 1, "#8a5a3c"); kb.rect(30, 20, 2, 13, "#6a4228");
      const dc = [["#8a8a96", "#a8a8b4"], ["#c8664a", "#e08a6a"], ["#4f7fa0", "#e0b860"]][n];
      kb.rect(32, 25, 16, 6, dc[0]); kb.rect(32, 25, 16, 1, dc[1]); kb.rect(32, 30, 16, 1, mixc(dc[0], "#1c1218", .3)); kb.rect(32, 22, 5, 3, "#f2eee0"); kb.rect(32, 22, 5, 1, "#fff");
      kb.rect(26, 22, 3, 11, "#6a4228"); kb.rect(26, 20, 3, 2, "#e8c060"); // criado-mudo + abajur
      kb.rect(25, 18, 5, 3, "#e8d098"); k.lamp(27, 20, 4, 26, "#ffb060");
      if (n >= 1) picture(kb, 38, 8, 8, 6, "mar", n);
      if (n === 2) luzinhas(k, 24, 62, 3);
      bulb(k, n ? 40 : 40, n === 0 ? 3 : 2, n);
      // sapatos e meia fora do lugar
      kb.rect(36, 34, 3, 2, "#2a1f22"); kb.rect(41, 36, 3, 1, "#e8e4e0"); kb.rect(8, 35, 4, 2, "#c8402c");
      // vão da escada à direita
      // gente
      if (c.dia) { cat(kb, 36, 15, f, "sleep", "#d89a5c", "#a8683a"); }
      else if (c.tarde) { pessoa(kb, GENTE.crianca, P.sit(f % 4), 12, 33, false); kb.rect(14, 24, 4, 3, "#f2eee0"); kb.rect(14, 24, 4, 1, "#c8664a"); pessoa(kb, GENTE.morad1, P.carry(f % 4), 28 + Math.round(20 * (f % 8) / 7), 34, false); kb.rect(36 + Math.round(20 * (f % 8) / 7) - 8, 20, 6, 4, "#e8a0a0"); }
      else { deitado(kb, 5, 14 - 0, f, { skin: 1, hair: "#2b2024", blanket: "#4f7fa0", len: 8 }); deitado(kb, 33, 20, f, { skin: 0, hair: "#7a4a2c", blanket: "#a8603c", len: 8 }); }
    });
    // ----- laje com vão da escada -----
    b.rect(0, 40, 64, 8, "#cdbfa8"); b.rect(0, 45, 64, 3, "#a8997f"); b.rect(0, 40, 64, 1, "#e0d4bc");
    for (let x = 1; x < 64; x += 4) b.set(x, 41, "#b8ab94");
    // ----- andar de baixo: sala e cozinha -----
    andar(c, 48, (k) => {
      const kb = k.b; interior(k);
      win(k, 4, 8, 12, 14, { curtain: n === 0 ? null : "#e8c060", curtainW: 2, seed: 2 });
      // cozinha à direita
      kb.rect(46, 24, 18, 9, n === 2 ? "#3a6a5a" : n === 1 ? "#d8d0bc" : "#8a6a50"); kb.rect(46, 23, 18, 1, "#e8e4e0"); kb.rect(46, 5, 18, 8, n === 2 ? "#3a6a5a" : n === 1 ? "#d8d0bc" : "#8a6a50"); kb.rect(54, 5, 1, 8, "#5a4a40");
      kb.rect(48, 19, 6, 4, "#8a8a96"); kb.rect(48, 19, 6, 1, "#b0b0bc"); if (!c.dia) steam(kb, 50, 16, f, "#e8e4e0");
      // sofá + TV
      const sc = [["#7a3a44", "#9a4a54", "#5a2a34"], ["#4f7fa0", "#6a9ac0", "#3a6080"], ["#c8a05c", "#e8c47c", "#8a6a34"]][n];
      kb.rect(22, 24, 18, 9, sc[0]); kb.rect(22, 24, 18, 2, sc[1]); kb.rect(20, 25, 3, 8, sc[2]); kb.rect(39, 25, 3, 8, sc[2]); kb.rect(23, 30, 16, 3, sc[2]);
      kb.rect(23, 7, 16, 12, "#3a3a46"); kb.rect(23, 7, 16, 1, "#5a5a66"); // TV sobre o sofá? não: painel/quadro
      const tvk = c.dia ? "off" : c.tarde ? "novela" : "barras";
      kb.rect(23, 7, 16, 12, "#2b2024"); tvTubo(k, 24, 8, 14, 10, tvk, f);
      if (n >= 1) plant(kb, 40, 33, 6, f, "#d8d0bc", "#5f8a6a");
      bulb(k, 32, n === 0 ? 3 : 1, n);
      // robô aspirador (vai e volta)
      const rx = 6 + Math.round(40 * Math.abs(Math.sin(f / 8 * Math.PI)));
      kb.rect(rx, 37, 8, 2, "#3a3a46"); kb.rect(rx, 36, 8, 1, "#6a6a76"); kb.set(rx + 6, 36, c.lit ? "#8fe0a0" : "#e8c84c");
      kb.rect(30, 38, 2, 1, "#e8e4e0"); // a meia que o robô desvia
      // gente
      if (c.dia) { /* vazio: só o robô */ }
      else if (c.tarde) { pessoa(kb, GENTE.morad2, P.knead(f % 4), 56, 33); pessoa(kb, GENTE.morad3, P.watch(f % 4), 31, 34, false); }
      else { /* noite: ninguém, TV falando sozinha e robô */ }
    });
    // escada: degraus atravessam a laje e o vão
    b.rect(24, 33, 22, 15, c.dia ? "#6d6354" : "#6d6354"); // vão (mostra a parede de baixo)
    b.rect(24, 33, 22, 15, mixc(W[0], "#1c1218", .35));
    for (let s = 0; s < 8; s++) { const x = 24 + s * 3, y = 81 - s * 6; b.rect(x, y, 5, 2, "#a8803c"); b.rect(x, y, 5, 1, "#d9b46c"); b.rect(x, y + 2, 3, 6 + 0, "#6a4228"); }
    // guarda-corpo no vão do andar de cima
    b.rect(24, 24, 1, 9, "#6d6354"); b.rect(24, 24, 22, 1, "#8a7a68"); for (let x = 26; x < 46; x += 4) b.rect(x, 25, 1, 8, "#6d6354");
    b.rect(24, 46, 22, 2, "#a8997f");
  } });
