// ===== COMÉRCIO: padaria (4), loja/banca (2), escritório (3), central de cobrança (3), mercado (4x2) =====
function grade(c, x, y, w, h, frac) { // portão de enrolar: frac 0..1 de quanto desceu
  const b = c.b, hh = Math.round(h * frac);
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) b.set(x + i, y + j, j % 3 == 2 ? "#6a6a76" : (j % 3 == 0 ? "#9a9aa6" : "#8a8a96"));
  if (hh) { b.rect(x, y + hh - 1, w, 2, "#5a5a66"); b.rect(x + (w >> 1) - 1, y + hh, 3, 1, "#e8c84c"); }
}
function letreiro(c, x, y, w, txt, col) { // placa em barras de pixel (sem fonte): cada letra = coluna de 2 px alternando altura
  const b = c.b; b.rect(x, y, w, 5, "#2b2024"); b.rect(x, y, w, 1, "#4a3a3c");
  for (let i = 0; i < w - 3; i += 2) b.rect(x + 2 + i, y + 2, 1, 1 + ((i * 7 + txt) % 3), c.lit ? col : "#6a5a4a");
  if (c.lit) c.lamp(x + (w >> 1), y + 2, 2, 12, col, false);
}
function bancada(c, x, y, w, nivel, cor) { // balcão com 3 acabamentos
  const b = c.b, m = [["#8a5a3c", "#b07a52", "#6a4228"], ["#d8d0bc", "#f2eee0", "#a8a090"], ["#e8e4e0", "#ffffff", "#a8a49c"]][nivel];
  b.rect(x, y, w, 8, cor || m[0]); b.rect(x, y - 1, w, 2, m[1]); b.rect(x, y + 1, w, 1, m[2]); b.rect(x, y + 7, w, 1, m[2]);
  if (nivel === 2) { b.rect(x, y - 2, w, 1, "#e0b860"); for (let i = 2; i < w - 2; i += 8) b.rect(x + i, y + 3, 5, 3, "#a8803c"); }
  else for (let i = 2; i < w - 2; i += 9) { b.rect(x + i, y + 3, 6, 4, mixc(m[0], "#fff", .1)); b.rect(x + i, y + 3, 6, 1, m[1]); }
}

// ---------------- PADARIA (64 px) ----------------
sala({ id: "padaria", label: "Padaria", cells: 4, group: "comércio", mode: "com",
  note: "4 espaços. De dia o padeiro amassa e o cliente conta moedas; ao entardecer varrem e o último cliente sai; de noite o portão desce e o forno ainda brilha. A bandeja queimada fumega sem ninguém olhar, em qualquer fase.",
  draw(c, f, fase, n) {
    const b = c.b; b.rect(0, 0, 64, 40, "#efe0bd");
    // azulejo: nível 0 branco simples, 1 azul, 2 azul e terracota (Athos Bulcão)
    for (let y = 22; y < 32; y++) for (let x = 0; x < 64; x++) b.set(x, y, n === 0 ? ((x % 4 == 0 || y % 4 == 2) ? "#c8c0a8" : "#f2eee0") : n === 1 ? ((x % 4 == 0 || y % 4 == 2) ? "#3a6080" : "#4f7fa0") : ((((x >> 2) + (y >> 2)) % 3 == 0) ? "#c8664a" : ((x % 4 == 0 || y % 4 == 2) ? "#3a6080" : "#4f7fa0")));
    b.rect(0, 21, 64, 1, "#4f7fa0"); b.rect(0, 20, 64, 1, "#3a6080");
    for (let y = 32; y < 40; y++) for (let x = 0; x < 64; x++) b.set(x, y, n === 2 ? (((x >> 3) + (y >> 2)) % 2 ? "#f2eee0" : "#2b2024") : ((x >> 2) + (y >> 2)) % 2 ? "#c9b08a" : "#b49a76");
    b.rect(0, 32, 64, 1, "#8a7658");
    // relógio (parado às 16h: pão de queijo só às 16h)
    b.disc(32, 7, 4, "#f2eee0"); b.disc(32, 7, 3, "#fffaf0"); b.set(32, 7, "#2b2024"); b.line(32, 7, 32, 4, "#2b2024"); b.line(32, 7, 35, 7 + 1, "#2b2024"); b.set(32 + (f % 2 ? 0 : 0), 10, "#c8664a");
    b.rect(42, 8, 20, 1, "#7a5436"); b.rect(42, 9, 20, 1, "#a8803c");
    for (let i = 0; i < 4; i++) { b.rect(43 + i * 5, 5, 4, 3, ["#c8663a", "#a8c06a", "#e8c48c", "#c8663a"][i]); b.rect(43 + i * 5, 5, 4, 1, "#f2eee0"); }
    b.rect(52, 12, 10, 6, "#f2eee0"); b.rect(52, 12, 10, 1, "#c8663a"); for (let i = 0; i < 4; i++) b.rect(54 + i * 2, 14, 1, 2, "#2b2024"); b.rect(53, 17, 8, 1, "#c8663a");
    // forno de tijolo
    b.rect(14, 2, 4, 10, "#6a4a44"); b.rect(13, 2, 6, 1, "#4a3430");
    for (let y = 10; y < 32; y++) for (let x = 2; x < 20; x++) { const row = (y - 10) >> 1, off = row % 2 ? 3 : 0; b.set(x, y, ((y - 10) % 2 == 1) || ((x + off) % 6 == 0) ? "#7a3a2c" : (row % 3 == 1 ? "#b8604a" : "#a8523c")); }
    b.rect(2, 10, 18, 2, "#6a3228"); b.rect(2, 10, 18, 1, "#8a4a3a");
    b.rect(5, 21, 12, 11, "#1c1010"); for (let i = 0; i < 5; i++) b.set(6 + i, 21 + (i % 2), "#1c1010"); b.rect(6, 20, 10, 1, "#7a3a2c"); b.rect(5, 20, 1, 1, "#a8523c");
    const fire = [["#f08a2c", "#ffd36b"], ["#d8402c", "#f08a2c"], ["#f08a2c", "#ffd36b"], ["#ffd36b", "#fff0b0"]][f % 4], fh = c.noite ? 1 : 0;
    for (let i = 0; i < 10; i++) { const h = Math.max(1, 2 + ((i * 7 + f * 3) % 4) - fh * 2); b.rect(6 + i, 31 - h, 1, h, i % 3 == 0 ? fire[1] : fire[0]); }
    b.rect(6, 31, 10, 1, "#d8402c"); c.lights.push({ x: 10, y: 27, r1: c.noite ? 4 : 6, r2: c.noite ? 16 : 18, col: "#ffb060" });
    if (!c.noite) { b.rect(8, 27, 3, 2, "#d9a45c"); b.rect(8, 27, 3, 1, "#e8c48c"); b.rect(13, 26, 3, 2, "#c8903c"); }
    b.rect(4, 8, 10, 1, "#4a4a56"); for (const x of [5, 8, 11]) b.rect(x, 6, 2, 2, "#1c1214"); steam(b, 5, 4, f, "#6a6a76"); steam(b, 11, 4, f + 2, "#6a6a76"); // a bandeja queimada, sempre
    b.rect(21, 26, 6, 7, "#e8dcc0"); b.rect(21, 26, 6, 1, "#c8bc9c"); b.rect(22, 28, 4, 2, "#c8663a"); b.rect(23, 28, 2, 2, "#f2eee0"); b.rect(21, 26, 1, 7, "#c8bc9c");
    // balcão e vitrine
    bancada(c, 23, 25, 38, n);
    b.rect(24, 15, 20, 9, "#cfe6e8"); b.rect(24, 15, 20, 1, "#9ac0c8"); b.rect(24, 15, 1, 9, "#9ac0c8"); b.rect(43, 15, 1, 9, "#9ac0c8"); b.rect(25, 19, 18, 1, "#a8c8d0"); b.rect(25, 23, 18, 1, "#8aa8b0");
    for (let i = 0; i < 4; i++) { b.rect(26 + i * 4, 17, 3, 2, "#d9a45c"); b.set(27 + i * 4, 17, "#a8702c"); b.rect(26 + i * 4, 17, 3, 1, "#e8c48c"); }
    b.rect(26, 21, 3, 2, "#e8c48c"); b.set(27, 21, "#f6f0e0"); b.set(26, 22, "#f6f0e0"); b.rect(30, 21, 3, 2, "#8a5a30"); b.set(31, 21, "#6a3a1c");
    for (let i = 0; i < 3; i++) { const x = 34 + i * 3; b.set(x, 21, "#d98a3c"); b.rect(x - 1, 22, 3, 1, "#d98a3c"); b.set(x, 23, "#b8661c"); }
    if (n === 2) { b.rect(38, 11, 9, 1, "#e0b860"); b.rect(40, 12, 5, 3, "#f2eee0"); b.rect(40, 12, 5, 1, "#ffffff"); b.rect(41, 10, 3, 1, "#c8664a"); } // bolo na redoma
    b.rect(53, 19, 8, 5, "#7a7a86"); b.rect(53, 19, 8, 1, "#9a9aa6"); b.rect(54, 20, 4, 2, c.lit ? "#8fe0a0" : "#2a4a3a"); b.rect(54, 22, 6, 1, "#4a4a56"); for (let i = 0; i < 3; i++) b.set(55 + i * 2, 23, "#2b2024");
    // toldo nos níveis 1 e 2
    if (n >= 1) for (let x = 22; x < 62; x++) { const s = (x >> 2) % 2; b.rect(x, 0, 1, 3, s ? "#f2eee0" : (n === 2 ? "#2b2024" : "#c8664a")); b.set(x, 3, s ? "#c8bc9c" : "#8a3a2a"); }
    // pendentes
    const pen = n === 0 ? 0 : 1; if (pen) for (const x of [30, 52]) { b.rect(x, 3, 1, 5, "#2b2024"); b.rect(x - 2, 8, 5, 2, n === 2 ? "#e0b860" : "#c8664a"); b.rect(x - 1, 10, 3, 1, c.lit ? "#fff0b8" : "#8a8070"); c.lamp(x, 11, 3, 18, "#ffe0a0"); }
    // detalhe: máquina de senha vermelha no balcão e um pão que rolou para o chão
    b.rect(39, 22, 3, 3, "#c8402c"); b.set(40, 23, "#f2eee0"); b.rect(20, 37, 3, 2, "#d9a45c"); b.set(20, 37, "#e8c48c");
    // gato na vitrine
    cat(b, 27, 10, f, "sleep"); if (c.lit) b.set(28, 9, "#b8c8d0");
    // gente
    if (c.dia) {
      pessoa(b, CIV.baker, P.knead(f % 4), 47, 32); b.rect(43, 26, 10, 1, "#a8803c"); b.rect(44, 25, 8, 1, "#d9b46c"); for (let i = 0; i < 3; i++) b.set(45 + ((f + i * 2) % 7), 24 - ((f + i) % 3), "#f6f0e0");
      pessoa(b, GENTE.clientA, P.coins(f % 4), 36, 38, true); moeda(b, 33 + [0, -1, -2, -1][f % 4], 27 + [2, 0, -3, 0][f % 4]); b.rect(31, 32, 3, 4, "#d9b46c"); b.rect(31, 31, 3, 1, "#c8a05c");
    } else if (c.tarde) {
      pessoa(b, CIV.baker, P.sweep(f % 4), 46, 33); b.rect(51, 24 + (f % 2), 1, 9, "#7a5436"); b.rect(50, 32, 4, 1, "#c8a05c"); // vassoura
      anda(c, GENTE.clientB, 38, 74, 38, f); // último cliente indo embora, sacola na mão
      grade(c, 22, 14, 40, 18, .0);
    } else {
      grade(c, 22, 14, 40, 19, 1);
      if (!c.lit) { b.rect(46, 8, 6, 4, "#e8e4e0"); b.set(48, 10, f % 4 < 2 ? "#c8402c" : "#4a1a1a"); b.set(49, 10, "#2b2024"); } // placa "volto já" que ficou
    }
  } });

// ---------------- LOJA / BANCA (32 px) ----------------
sala({ id: "loja", label: "Banca e chaveiro", cells: 2, group: "comércio", mode: "com",
  note: "2 espaços (loja pequena, +1,5% de renda global). Banca de jornal com chaveiro: todas as manchetes são iguais, o rádio toca a mesma música e o gato dorme em cima da edição de ontem.",
  draw(c, f, fase, n) {
    const b = c.b; wall(b, 0, 0, 32, 33, n === 0 ? "#e0d0a8" : n === 1 ? "#4f7fa0" : "#2f5a52", n === 0 ? "#d0bf94" : n === 1 ? "#3a6080" : "#244840", n === 2 ? "tile" : "stripe");
    floor(b, 0, 33, 32, 7, "#b49a76", "#8a7658", "tile"); b.rect(0, 0, 32, 1, "#6d6354");
    // chaves penduradas (painel)
    b.rect(2, 4, 12, 16, "#5a4a40"); b.rect(2, 4, 12, 1, "#7a6a5c"); for (let i = 0; i < 12; i++) { const x = 3 + (i % 4) * 3, y = 6 + (i >> 2) * 5; b.set(x, y, "#c8c4c0"); b.rect(x, y + 1, 1, 2, "#e0b860" + ""); b.set(x, y + 3, i % 3 ? "#e0b860" : "#c8664a"); }
    b.rect(3, 21, 10, 1, "#8a7a68");
    // revistas expostas
    for (let i = 0; i < 4; i++) { const x = 16 + i * 4; b.rect(x, 6, 3, 5, ["#c8664a", "#4f7fa0", "#e8c060", "#5f8a6a"][i]); b.rect(x, 6, 3, 1, "#f2eee0"); b.set(x + 1, 8, "#f2eee0"); b.rect(x, 12, 3, 5, ["#e8c060", "#c8664a", "#5f8a6a", "#4f7fa0"][i]); b.rect(x, 12, 3, 1, "#f2eee0"); }
    b.rect(15, 11, 15, 1, "#6a4a38"); b.rect(15, 17, 15, 1, "#6a4a38");
    // rádio que toca a mesma música
    b.rect(22, 20, 7, 4, "#8a6a40"); b.rect(22, 20, 7, 1, "#a88a58"); b.rect(23, 21, 3, 2, "#2b2024"); b.set(27, 22, "#ffd36b"); b.set(28, 22, "#c8402c");
    if (c.lit) for (let i = 0; i < 2; i++) { const k = (f + i * 2) % 6; b.set(26 + k % 4, 18 - k, "#ffd36b"); b.rect(25 + (k + 1) % 4, 17 - k, 1, 2, "#ffd36b"); b.set(26 + (k + 1) % 4, 17 - k, "#ffd36b"); }
    // balcão
    bancada(c, 0, 26, 32, n);
    // jornais empilhados (mesma manchete) + gato
    for (let i = 0; i < 4; i++) { b.rect(18, 24 - i, 12, 1, i % 2 ? "#e8e4e0" : "#cfc8b8"); } b.rect(18, 20, 12, 1, "#2b2024"); b.rect(20, 20, 6, 0, "#2b2024");
    cat(b, 18, 15, f, c.dia || c.tarde ? "sleep" : "sleep", "#8a8a96", "#5a5a66");
    if (n >= 1) { b.rect(3, 22, 8, 3, "#e8d098"); b.rect(3, 22, 8, 1, "#ffffff"); }
    // toldo
    for (let x = 0; x < 32; x++) { const s = (x >> 2) % 2; b.rect(x, 1, 1, 3, s ? "#f2eee0" : "#c8664a"); b.set(x, 4, s ? "#c8bc9c" : "#8a3a2a"); }
    bulb(c, 16, 6, n);
    // gente
    if (c.dia) { pessoa(b, GENTE.idoso, P.sit(f % 4), 10, 33); b.rect(7, 25, 6, 5, "#f2eee0"); b.rect(7, 25, 6, 1, "#c8c4c0"); b.rect(8, 27 + (f % 2), 4, 1, "#2b2024"); pessoa(b, GENTE.crianca, P.look(f % 4), 26, 38, true); }
    else if (c.tarde) { pessoa(b, GENTE.idoso, P.carry(f % 4), 12 + Math.round(6 * (f % 8) / 7), 34); b.rect(18 + Math.round(6 * (f % 8) / 7) - 4, 28, 6, 4, "#e8e4e0"); grade(c, 0, 5, 32, 21, .35); }
    else { grade(c, 0, 5, 32, 28, 1); }
  } });

// ---------------- ESCRITÓRIO (48 px) ----------------
sala({ id: "escritorio", label: "Escritório", cells: 3, group: "comércio", mode: "com",
  note: "3 espaços. Baia aberta: impressora que não para, planta que desiste e o gráfico do quadro que sempre melhora no fim. À noite o protetor de tela quica sozinho nos monitores e um pombo vigia a janela.",
  draw(c, f, fase, n) {
    const b = c.b; wall(b, 0, 0, 48, 33, n === 0 ? "#d8d4c8" : n === 1 ? "#cfdcd8" : "#bcc4cc", n === 0 ? "#c8c4b8" : n === 1 ? "#bccac6" : "#a8b2bc", n === 2 ? "tile" : "grain");
    floor(b, 0, 33, 48, 7, n === 0 ? "#7a7a86" : n === 1 ? "#6a7a8a" : "#4a5a6a", n === 0 ? "#6a6a76" : n === 1 ? "#5a6a7a" : "#3a4a5a", "check"); b.rect(0, 0, 48, 1, "#6d6354");
    // forro com luminárias
    for (const x of [10, 30]) { b.rect(x, 1, 10, 2, c.lit ? "#fffbe0" : "#8a8a86"); b.rect(x, 3, 10, 1, "#a8a49c"); c.lamp(x + 5, 3, 6, 26, "#fff4d0"); }
    // janela com pombo
    win(c, 28, 7, 16, 13, { seed: 6, nobar: false }); pombo(b, 33, 21 - 1 + 0, f, "bica"); b.rect(26, 21, 20, 1, "#a8a49c");
    // relógio + quadro de gráfico
    b.disc(24, 8, 4, "#f2eee0"); b.disc(24, 8, 3, "#fffaf0"); b.set(24, 8, "#2b2024"); const a = ((f >> 1) % 4) * Math.PI / 2; b.line(24, 8, 24 + Math.round(Math.sin(a) * 3), 8 - Math.round(Math.cos(a) * 3), "#2b2024");
    b.rect(2, 5, 17, 11, "#f2eee0"); b.rect(2, 5, 17, 1, "#8a8a96"); b.rect(2, 15, 17, 1, "#8a8a96"); b.rect(2, 5, 1, 11, "#8a8a96"); b.rect(18, 5, 1, 11, "#8a8a96");
    const g = [12, 13, 11, 13, 10, 9, 6, 5]; for (let i = 0; i < 7; i++) b.line(4 + i * 2, g[i], 6 + i * 2, g[i + 1], "#c8402c"); b.set(18 - 0, 5 + 2 - 0 + (f >> 1), "#c8402c"); b.rect(14, 6, 3, 2, "#5f8a6a"); // a seta sempre sobe no final
    // mesas e monitores
    const desk = [["#8a6a50", "#a8886a"], ["#e8e4e0", "#ffffff"], ["#3a3a46", "#5a5a66"]][n];
    for (const x of [3, 27]) { b.rect(x, 26, 18, 2, desk[0]); b.rect(x, 26, 18, 1, desk[1]); b.rect(x + 1, 28, 2, 5, mixc(desk[0], "#1c1218", .3)); b.rect(x + 15, 28, 2, 5, mixc(desk[0], "#1c1218", .3)); b.rect(x + 3, 28, 6, 4, "#5a5a66"); }
    // monitores (protetor de tela quica à noite)
    const mx = (x0) => { const px = 1 + Math.abs(((f * 2 + x0) % 8) - 4), py = 1 + Math.abs(((f * 3 + x0) % 6) - 3); return [px, py]; };
    for (const [x, who] of [[6, 0], [30, 1]]) { monitor(b, x, 18, 9, 7, f); if (c.noite) { b.rect(x + 1, 19, 7, 5, "#10161c"); const [px, py] = mx(x); b.rect(x + Math.min(px, 5), 19 + Math.min(py, 3), 2, 2, ["#6aa8e8", "#e8806a", "#8ae8c0", "#e8c060"][f % 4]); c.lights.push({ x: x + 4, y: 21, r1: 2, r2: 12, col: "#6aa8e8" }); } }
    // impressora que não para
    b.rect(20, 22, 6, 4, "#e8e4e0"); b.rect(20, 22, 6, 1, "#ffffff"); b.rect(20, 25, 6, 1, "#a8a49c"); b.set(25, 23, c.noite ? (f % 2 ? "#c8402c" : "#4a1a1a") : "#8fe0a0");
    b.rect(21, 18, 4, 4, "#f2eee0"); for (let i = 0; i < 3; i++) b.set(22 + i % 2, 19 + i, "#8a8a96");
    for (let i = 0; i < 4; i++) b.rect(22, 26 + i, 1, 1, "#f2eee0"); // papel saindo sem parar
    b.rect(19, 27, 8, 6, "#a8a49c"); b.rect(19, 27, 8, 1, "#c8c4bc");
    if (n >= 1) { b.rect(19, 27, 8, 6, "#8a8a96"); } 
    // planta desistindo
    plant(b, 41, 33, 4, 0, "#c8664a", n >= 1 ? "#5f8a6a" : "#8a8a4a"); if (n === 0) { b.set(43, 22, "#8a7a3a"); b.set(45, 24, "#8a7a3a"); }
    if (n >= 2) { b.rect(0, 2, 48, 1, "#e0b860"); picture(b, 22, 14, 0, 0, "x", n); }
    // gente
    if (c.dia) { cadeira(b, 9, 33, false); cadeira(b, 35, 33, true); pessoa(b, GENTE.escr1, P.type(f % 4), 10, 33); pessoa(b, GENTE.escr2, P.type((f + 2) % 4), 34, 33, true); pessoa(b, GENTE.escr3, P.phone(f % 4), 24, 37); }
    else if (c.tarde) { cadeira(b, 35, 33, true); cadeira(b, 9, 33, false); pessoa(b, GENTE.escr2, P.type(f % 4), 34, 33, true); anda(c, GENTE.escr1, 10, 62, 35, f); b.rect(0, 0, 0, 0, "#000"); }
    else { cadeira(b, 9, 33, false); cadeira(b, 35, 33, true); b.rect(5, 20, 5, 5, "#4f7fa0"); b.rect(5, 20, 5, 1, "#6a9ac0"); /* paletó esquecido na cadeira */ }
  } });

// ---------------- CENTRAL DE COBRANÇA (48 px) ----------------
sala({ id: "central", label: "Central de Cobrança", cells: 3, group: "serviço", mode: "com",
  note: "3 espaços, só no térreo. Guichê com carimbo, tubo pneumático levando cápsulas de moedas até o cofre e uma senha que nunca passa de 'um'. À noite o cofre trabalha sozinho (modo automático) e a luzinha pisca.",
  draw(c, f, fase, n) {
    const b = c.b; wall(b, 0, 0, 48, 33, n === 0 ? "#d8d0b8" : n === 1 ? "#cfc4a0" : "#c4b890", n === 0 ? "#c8c0a4" : "#bfb38c", n === 2 ? "tile" : "stripe");
    floor(b, 0, 33, 48, 7, n === 2 ? "#e8e4e0" : "#a89878", n === 2 ? "#6a6a76" : "#8a7a5c", n === 2 ? "check" : "tile"); b.rect(0, 0, 48, 1, "#6d6354");
    // tubo pneumático (sobe pela parede e vai ao cofre)
    b.rect(2, 4, 40, 2, "#b0b0bc"); b.rect(2, 4, 40, 1, "#e0e0ea"); b.rect(2, 6, 40, 1, "#6a6a76"); b.rect(2, 4, 2, 18, "#b0b0bc"); b.rect(2, 4, 1, 18, "#e0e0ea"); b.rect(3, 6, 1, 16, "#6a6a76");
    const tcap = ((f * 6) % 48); const cx = tcap < 40 ? 2 + tcap : 2, cy = tcap < 40 ? 4 : 4 + (tcap - 40);
    if (!c.noite) { b.rect(cx, cy, 5, 2, "#e0b860"); b.rect(cx, cy, 5, 1, "#ffe08a"); b.set(cx + 1, cy + 1, "#8a6a34"); } else { b.rect(2 + (f * 5) % 38, 4, 3, 2, "#e0b860"); }
    // cofre grande
    b.rect(32, 14, 14, 19, "#4a5668"); b.rect(32, 14, 14, 1, "#6a7a8c"); b.rect(32, 32, 14, 1, "#2a3448"); b.rect(33, 15, 12, 17, "#55657a"); b.disc(39, 24, 4, "#8a8a96"); b.disc(39, 24, 3, "#6a6a76"); b.line(39, 24, 39 + [2, 0, -2, 0][f % 4], 24 + [0, 2, 0, -2][f % 4], "#e0b860"); b.rect(36, 24, 1, 1, "#e0b860");
    b.set(44, 16, c.noite ? (f % 2 ? "#8fe0a0" : "#2a4a3a") : "#8fe0a0"); c.lights.push({ x: 44, y: 16, r1: 1, r2: c.noite ? 9 : 5, col: "#8fe0a0" });
    // moedas empilhadas
    for (let i = 0; i < 5; i++) { b.rect(28, 32 - i * 2, 4, 2, "#e0b860"); b.rect(28, 32 - i * 2, 4, 1, "#ffe08a"); }
    // guichê
    const gl = n === 0 ? "#8a6a50" : n === 1 ? "#b8bcc0" : "#e0b860";
    b.rect(2, 22, 26, 11, n === 2 ? "#e8e4e0" : "#8a5a3c"); b.rect(2, 22, 26, 2, n === 2 ? "#ffffff" : "#b07a52"); b.rect(2, 31, 26, 2, "#4a2e22");
    if (n >= 1) { b.rect(3, 12, 24, 10, "#cfe6e8"); for (let x = 3; x < 27; x += 4) b.rect(x, 12, 1, 10, gl); } // vidro com barras
    b.rect(2, 11, 26, 2, gl); b.rect(2, 11, 26, 1, mixc(gl, "#fff", .3));
    if (n === 0) { b.rect(4, 13, 22, 1, "#6a4228"); } // sem vidro: só um arame
    b.rect(11, 22, 8, 2, "#2b2024"); // vão de passar papéis
    // senha e plaquinha "volto já"
    b.rect(18, 5, 10, 5, "#1c1218"); b.rect(20, 6, 1, 3, "#ff5a3c"); b.rect(22, 6, 1, 1, "#ff5a3c"); b.rect(22, 8, 3, 1, "#ff5a3c"); b.rect(24, 6, 1, 3, "#ff5a3c");
    b.rect(5, 15, 6, 5, "#e8e4e0"); b.rect(5, 15, 6, 1, "#c8402c"); b.set(7, 17, "#2b2024"); b.set(9, 17, "#2b2024");
    // gente: atendente
    if (c.dia) { pessoa(b, GENTE.caixa, P.stamp(f % 4), 21, 33); b.rect(17, 21 + (f % 4 == 2 ? 1 : 0), 4, 2, "#c8402c"); b.rect(10, 21, 6, 1, "#f2eee0"); pessoa(b, GENTE.clientC, P.stand(f % 4), 40, 38, true); }
    else if (c.tarde) { pessoa(b, GENTE.caixa, P.coins(f % 4), 21, 33); moeda(b, 15 + [0, -1, -2, -1][f % 4], 22 + [2, 0, -3, 0][f % 4]); }
    else { grade(c, 2, 11, 26, 22, 1); }
  } });

// ---------------- MERCADO (64x88, 2 andares): salão embaixo, estoque em cima ----------------
sala({ id: "mercado", label: "Mercado (4×2)", cells: 4, floors: 2, group: "comércio", mode: "com",
  note: "4 espaços em 2 andares. Salão com corredores, freezer e caixa; estoque em cima, com esteira que desce as caixas. De noite o portão fecha e o gato assume o estoque.",
  draw(c, f, fase, n) {
    const b = c.b, pc = ["#c8664a", "#4f7fa0", "#e8c060", "#5f8a6a", "#e8a0a0"];
    // ----- estoque (cima) -----
    andar(c, 0, (k) => {
      const kb = k.b; wall(kb, 0, 0, 64, 33, n === 0 ? "#b8b0a0" : "#c8c0b0", n === 0 ? "#a8a090" : "#b8b0a0", "brick"); floor(kb, 0, 33, 64, 7, "#8a8480", "#6a6460", "conc"); kb.rect(0, 0, 64, 1, "#6d6354");
      for (let s = 0; s < 3; s++) { const x = 3 + s * 17; kb.rect(x, 6, 2, 27, "#6a6a76"); kb.rect(x + 14, 6, 2, 27, "#6a6a76"); for (const y of [14, 24, 33]) kb.rect(x, y, 16, 2, "#8a8a96");
        for (let r = 0; r < 3; r++) { const y = [14, 24, 33][r]; for (let i = 0; i < 3; i++) { kb.rect(x + 2 + i * 4, y - 6 + ((i + s + r) % 2), 4, 6 - ((i + s + r) % 2), (i + r + s) % 2 ? "#c8a46a" : "#a8845a"); kb.rect(x + 2 + i * 4, y - 6 + ((i + s + r) % 2), 4, 1, "#e0c890"); kb.set(x + 3 + i * 4, y - 3, "#f2eee0"); } } }
      if (n >= 1) { kb.rect(51, 6, 11, 10, "#e8e4e0"); kb.rect(52, 7, 9, 8, "#cfe6e8"); } // janelinha de ventilação
      bulb(k, 32, 0, n === 0 ? 0 : 1);
      if (c.dia) { pessoa(kb, GENTE.macacao, P.lift(f % 4), 22, 33); kb.rect(26, 10 - ([0, -3, -5, -3][f % 4]) + 6, 6, 5, "#c8a46a"); kb.rect(26, 10 - ([0, -3, -5, -3][f % 4]) + 6, 6, 1, "#e0c890"); }
      else if (c.tarde) { pessoa(kb, GENTE.macacao, P.carry(f % 4), 6 + Math.round(40 * (f % 8) / 7), 34); kb.rect(14 + Math.round(40 * (f % 8) / 7) - 2, 28, 6, 5, "#c8a46a"); }
      else { cat(kb, 6, 4, f, "sleep"); kb.rect(4, 11, 14, 3, "#c8a46a"); }
    });
    b.rect(0, 40, 64, 8, "#cdbfa8"); b.rect(0, 45, 64, 3, "#a8997f"); b.rect(0, 40, 64, 1, "#e0d4bc"); for (let x = 1; x < 64; x += 4) b.set(x, 41, "#b8ab94");
    // ----- salão (baixo) -----
    andar(c, 48, (k) => {
      const kb = k.b; wall(kb, 0, 0, 64, 33, n === 0 ? "#e8e0c8" : n === 1 ? "#f2eee0" : "#e8f0ec", n === 0 ? "#d8d0b4" : n === 1 ? "#d8d0bc" : "#c8d8d0", n === 2 ? "tile" : "grain");
      floor(kb, 0, 33, 64, 7, n === 2 ? "#f2eee0" : "#b49a76", n === 2 ? "#4f7fa0" : "#8a7658", "check"); kb.rect(0, 0, 64, 1, "#6d6354");
      // placa de oferta com cores de 'promoção'
      kb.rect(22, 3, 20, 4, "#c8402c"); kb.rect(22, 3, 20, 1, "#e8604c"); for (let i = 0; i < 8; i++) kb.rect(24 + i * 2, 4, 1, 2, c.lit ? "#ffe08a" : "#8a6a4a");
      // prateleiras com produtos coloridos
      for (let s = 0; s < 2; s++) { const x = 3 + s * 20; kb.rect(x, 10, 16, 23, "#8a8a96"); kb.rect(x, 10, 16, 1, "#b0b0bc"); for (const y of [17, 25, 33]) kb.rect(x, y, 16, 1, "#6a6a76");
        for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const y = [17, 25, 33][r], h = 4 + ((i * 3 + r + s) % 3); kb.rect(x + 1 + i * 2 + (i >> 1), y - h, 3, h, pc[(i + r * 2 + s) % 5]); kb.set(x + 1 + i * 2 + (i >> 1), y - h, mixc(pc[(i + r * 2 + s) % 5], "#fff", .4)); } }
      // freezer com brilho frio
      kb.rect(44, 14, 8, 19, "#cfe6e8"); kb.rect(44, 14, 8, 1, "#ffffff"); kb.rect(44, 32, 8, 1, "#6a8aa0"); kb.rect(47, 14, 1, 19, "#8ab0c0"); for (let i = 0; i < 4; i++) { kb.rect(45, 17 + i * 4, 2, 3, pc[i]); kb.rect(48, 17 + i * 4, 3, 3, pc[(i + 2) % 5]); } k.lamp(48, 24, 3, 18, "#cfe6ff", true);
      // caixa
      bancada(k, 54, 25, 10, n); kb.rect(55, 19, 6, 6, "#7a7a86"); kb.rect(56, 20, 3, 2, c.lit ? "#8fe0a0" : "#2a4a3a");
      bulb(k, 42, 3, n === 0 ? 1 : n);
      if (n >= 1) plant(kb, 28, 33 - 0, 0, f, "#c8664a", "#5f8a6a");
      if (c.dia) { pessoa(kb, GENTE.caixa, P.coins(f % 4), 58, 33, true); anda(k, GENTE.clientA, 4, 42, 37, f); kb.rect(14 + Math.round(38 * (f % 8) / 7), 30, 9, 4, "#8a8a96"); kb.rect(14 + Math.round(38 * (f % 8) / 7), 29, 9, 1, "#b0b0bc"); kb.disc(16 + Math.round(38 * (f % 8) / 7), 36, 1, "#2b2024"); kb.disc(21 + Math.round(38 * (f % 8) / 7), 36, 1, "#2b2024"); pessoa(kb, GENTE.clientC, P.look(f % 4), 33, 38, false); }
      else if (c.tarde) { pessoa(kb, GENTE.caixa, P.sweep(f % 4), 40, 34); pessoa(kb, GENTE.clientB, P.stand(f % 4), 58, 33, true); }
      else grade(k, 0, 8, 64, 32, 1);
    });
    // detalhe: carrinho abandonado torto no corredor e etiqueta de preço caída
    b.rect(30, 78, 9, 1, "#8a8a96"); b.rect(31, 79, 1, 4, "#8a8a96"); b.rect(37, 78, 1, 5, "#8a8a96"); b.rect(31, 83, 8, 1, "#8a8a96"); b.disc(32, 85, 1, "#2b2024"); b.disc(38, 85, 1, "#2b2024"); b.rect(32, 80, 5, 2, "#e8c060"); b.rect(10, 87, 3, 1, "#f2eee0"); b.set(11, 87, "#c8402c");
    // escada interna no canto direito
    b.rect(48, 33, 15, 15, mixc("#cdbfa8", "#1c1218", .4));
    for (let s = 0; s < 6; s++) { const x = 49 + s * 2, y = 81 - s * 8; b.rect(x, y, 4, 2, "#8a8a96"); b.rect(x, y, 4, 1, "#b0b0bc"); b.rect(x, y + 2, 2, 6, "#5a5a66"); }
    b.rect(48, 24, 1, 9, "#6d6354"); b.rect(48, 24, 15, 1, "#8a7a68"); b.rect(62, 24, 1, 9, "#6d6354");
  } });
