// ===== SUBSOLO (energia) e SERVIÇOS: gerador, baterias, faz-tudo, lavanderia, segurança, creche =====
function subParede(c, w, n) { // tom frio, concreto aparente com tubulação
  const b = c.b; wall(b, 0, 0, w, 33, n === 0 ? "#5a6470" : n === 1 ? "#66727e" : "#728090", n === 0 ? "#4a5460" : n === 1 ? "#56626e" : "#627080", n === 2 ? "tile" : "grain");
  floor(b, 0, 33, w, 7, "#3a424c", "#2a323c", "conc"); b.rect(0, 0, w, 1, "#2a323c");
  b.rect(0, 3, w, 2, "#8a8a96"); b.rect(0, 3, w, 1, "#b0b0bc"); b.rect(0, 5, w, 1, "#4a4a56"); for (let x = 6; x < w; x += 18) b.rect(x, 3, 2, 4, "#4a4a56"); // tubulação no teto
  for (let x = 4; x < w - 6; x += 20) { b.rect(x, 1, 6, 2, c.lit ? "#e8f4ff" : "#6a7a8a"); c.lamp(x + 3, 3, 4, 24, "#cfe6ff"); }
}
function luzStatus(c, x, y, n, f, cols) { for (let i = 0; i < n; i++) { const on = ((f >> 1) + i) % 3 != 0; c.b.set(x + i * 2, y, on ? cols[i % cols.length] : "#2a3a3a"); if (on) c.lights.push({ x: x + i * 2, y, r1: 0, r2: 5, col: cols[i % cols.length] }); } }
function placaPerigo(b, x, y) { b.rect(x, y, 7, 7, "#e8c84c"); b.rect(x, y, 7, 1, "#2b2024"); b.rect(x, y + 6, 7, 1, "#2b2024"); b.rect(x, y, 1, 7, "#2b2024"); b.rect(x + 6, y, 1, 7, "#2b2024"); b.rect(x + 3, y + 1, 1, 3, "#2b2024"); b.set(x + 3, y + 5, "#2b2024"); }

// ---------------- GERADOR (64 px) ----------------
sala({ id: "gerador", label: "Sala do gerador", cells: 4, group: "subsolo", mode: "sub",
  note: "4 espaços no subsolo. Motor a diesel com pistões animados, medidor com ponteiro e gato dormindo no motor quentinho. Nível 0 enferrujado e remendado, nível 2 reluzente com painel de status.",
  draw(c, f, fase, n) {
    const b = c.b; subParede(c, 64, n);
    const mc = n === 0 ? ["#7a6a50", "#9a7a50", "#5a4a38"] : n === 1 ? ["#4f7fa0", "#6a9ac0", "#3a6080"] : ["#c8664a", "#e08a6a", "#8a3a2a"];
    // motor: bloco + pistões
    b.rect(10, 18, 34, 15, mc[0]); b.rect(10, 18, 34, 2, mc[1]); b.rect(10, 31, 34, 2, mc[2]);
    for (let i = 0; i < 4; i++) { const x = 13 + i * 8, up = ((f + i * 2) % 4) < 2 ? 0 : 3; b.rect(x, 12 + up, 5, 7 - up, "#8a8a96"); b.rect(x, 12 + up, 5, 1, "#b0b0bc"); b.rect(x + 2, 8 + up, 1, 5, "#5a5a66"); b.rect(x - 1, 18, 7, 1, "#4a4a56"); }
    b.rect(44, 20, 8, 11, "#3a3a46"); b.disc(48, 25, 3, "#8a8a96"); b.disc(48, 25, 2, "#5a5a66"); b.line(48, 25, 48 + [2, 0, -2, 0][f % 4], 25 + [0, 2, 0, -2][f % 4], "#c8c4c0"); // volante
    b.rect(10, 33, 42, 2, "#2a2a32"); b.rect(12, 34, 38, 1, "#4a4a56"); // base
    if (n === 0) { for (const [x, y] of [[15, 24], [26, 27], [37, 22]]) { b.rect(x, y, 3, 2, "#c8c4c0"); b.set(x + 1, y, "#8a8a96"); } b.rect(20, 21, 4, 3, "#a8501c"); b.rect(30, 29, 5, 2, "#a8501c"); } // fita e ferrugem
    if (n === 2) { b.rect(10, 18, 34, 1, "#fff0d8"); b.rect(12, 25, 30, 1, "#e0b860"); }
    // medidor
    b.rect(54, 8, 8, 8, "#2b2a32"); b.disc(58, 12, 3, "#e8e4e0"); b.line(58, 12, 58 + [-2, -1, 1, 2][((f * 2) % 8) >> 1 & 3], 12 - 1 - ((f >> 1) % 2), "#c8402c"); b.rect(55, 14, 6, 1, "#5f8a6a");
    placaPerigo(b, 55, 19); luzStatus(c, 55, 28, 4, f, ["#8fe0a0", "#e8c84c", "#8fe0a0", "#ff5a3c"]);
    // barras de energia no painel (nível sobe/desce)
    b.rect(54, 30, 8, 3, "#1c1c24"); b.rect(55, 31, 1 + ((f * 3) % 6), 1, "#e8c84c");
    // gato no motor quentinho + poça de óleo
    if (!c.noite) cat(b, 38, 8, f, "sleep", "#8a8a96", "#5a5a66"); else cat(b, 38, 8, f, "sleep", "#8a8a96", "#5a5a66");
    b.rect(2, 36, 7, 2, "#1c1c24"); b.rect(3, 36, 3, 1, "#3a3a56");
    b.rect(2, 12, 6, 14, "#8a8a96"); b.rect(2, 12, 6, 1, "#b0b0bc"); b.rect(3, 14, 4, 3, "#c8402c"); b.rect(2, 25, 6, 1, "#5a5a66"); // galão de diesel
    if (n >= 1) { b.rect(0, 33, 64, 1, "#e8c84c"); for (let x = 0; x < 64; x += 6) b.rect(x, 33, 3, 1, "#2b2024"); }
    // gente
    if (c.dia) pessoa(b, GENTE.macacao, P.measure(f % 2), 20, 37 + 0, false);
    else if (c.tarde) pessoa(b, GENTE.macacao, P.trowel(f % 4), 22, 38, false);
    else { pessoa(b, GENTE.macacao, P.sit(f % 4), 20, 37, false); b.rect(25, 33, 4, 4, "#8a8a96"); steam(b, 26, 32, f); } // garrafa térmica
  } });

// ---------------- BANCO DE BATERIAS (48 px) ----------------
sala({ id: "baterias", label: "Banco de baterias", cells: 3, group: "subsolo", mode: "sub",
  note: "3 espaços no subsolo. Fileiras de células com barra de carga que sobe, bobina de transformador com faísca e uma extensão com benjamin que ninguém quer olhar.",
  draw(c, f, fase, n) {
    const b = c.b; subParede(c, 48, n);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = 3 + i * 8, y = 9 + r * 12; b.rect(x, y, 7, 11, "#3a3a46"); b.rect(x, y, 7, 1, "#5a5a66"); b.rect(x + 1, y - 1, 2, 1, "#c8402c"); b.rect(x + 4, y - 1, 2, 1, "#4f7fa0");
      const lvl = 1 + (((f >> 1) + i * 2 + r * 3) % 7) * (n >= 1 ? 1 : 0.7) | 0; b.rect(x + 1, y + 9 - Math.min(lvl, 8), 5, Math.min(lvl, 8), lvl > 5 ? "#8fe0a0" : lvl > 2 ? "#e8c84c" : "#ff5a3c"); c.lights.push({ x: x + 3, y: y + 5, r1: 0, r2: 6, col: "#8fe0a0" }); }
    b.rect(2, 33, 44, 1, "#e8c84c"); // transformador
    b.rect(37, 20, 9, 13, "#4a5668"); b.rect(37, 20, 9, 1, "#6a7a8c"); b.rect(39, 15, 2, 5, "#e8e4e0"); b.rect(43, 15, 2, 5, "#e8e4e0"); if (f % 4 < 2) { b.line(40, 14, 42 + (f % 2), 12, "#ffd36b"); b.line(42, 12, 44, 14, "#cfe6ff"); c.lights.push({ x: 42, y: 13, r1: 1, r2: 14, col: "#cfe6ff" }); }
    placaPerigo(b, 39, 22);
    // extensão com benjamin
    b.line(5, 33, 9, 36, "#2b2024"); b.line(9, 36, 14, 36, "#2b2024"); b.rect(14, 35, 5, 3, "#e8e4e0"); for (let i = 0; i < 3; i++) b.set(15 + i, 37, "#2b2024"); for (let i = 0; i < 4; i++) b.line(16, 36, 22 + i * 3, 37 + (i % 2), "#2b2024");
    if (c.noite) pessoa(b, GENTE.vigia, P.look(f % 4), 28, 38, false); else if (c.tarde) pessoa(b, GENTE.macacao, P.measure(f % 2), 28, 38, false);
    else pessoa(b, GENTE.macacao, P.phone(f % 4), 28, 38, false);
  } });

// ---------------- FAZ-TUDO (32 px) ----------------
sala({ id: "faztudo", label: "Oficina do faz-tudo", cells: 2, group: "serviço", mode: "com",
  note: "2 espaços. Bancada com painel de ferramentas, cadeira em conserto (a terceira perna é um cabo de vassoura) e o faz-tudo martelando em loop. De noite, o martelo descansa e a luz de um abajur fica acesa.",
  draw(c, f, fase, n) {
    const b = c.b; wall(b, 0, 0, 32, 33, n === 0 ? "#b8a888" : n === 1 ? "#a89878" : "#98887a", "#8a7a60", "brick"); floor(b, 0, 33, 32, 7, "#7a6a58", "#5a4a3a", "wood"); b.rect(0, 0, 32, 1, "#6d6354");
    // painel de ferramentas
    b.rect(2, 5, 16, 14, "#5a4a40"); b.rect(2, 5, 16, 1, "#7a6a5c"); const ferr = [[4, 7, 1, 7, "#c8c4c0"], [7, 7, 2, 5, "#c8402c"], [11, 7, 1, 8, "#8a8a96"], [14, 7, 2, 6, "#e8c84c"], [4, 15, 5, 1, "#c8c4c0"], [11, 16, 4, 1, "#5f8a6a"]]; for (const [x, y, w, h, col] of ferr) { b.rect(x, y, w, h, col); b.rect(x - 0, y, w, 1, mixc(col, "#fff", .3)); }
    for (let x = 3; x < 17; x += 3) b.set(x, 18, "#2b2024");
    if (n >= 1) { b.rect(20, 4, 9, 9, "#e8e4e0"); b.rect(21, 5, 7, 7, "#cfe6e8"); b.rect(24, 5, 1, 7, "#e8e4e0"); } // janelinha no nível 1+
    if (n === 2) { b.rect(0, 2, 32, 1, "#e0b860"); }
    // bancada com cadeira em conserto
    b.rect(0, 24, 32, 3, "#8a5a3c"); b.rect(0, 24, 32, 1, "#b07a52"); b.rect(2, 27, 2, 6, "#6a4228"); b.rect(28, 27, 2, 6, "#6a4228"); b.rect(2, 30, 28, 1, "#6a4228");
    b.rect(22, 18, 7, 2, "#a8803c"); b.rect(23, 20, 1, 4, "#6a4228"); b.rect(27, 20, 1, 4, "#6a4228"); b.rect(25, 19, 1, 5, "#c8a05c"); // cadeira de cabeça para baixo na bancada
    b.rect(11, 22, 4, 2, "#e8c84c"); // serra
    // abajur + pêndulo
    b.rect(26, 12, 1, 5, "#2b2024"); b.rect(24, 17, 5, 2, "#e8b86a"); c.lamp(26, 19, 3, 22, "#ffb060"); b.rect(26, 12, 1, 5, "#2b2024");
    bulb(c, 14, 2, 0);
    // gente
    if (c.dia) { pessoa(b, GENTE.macacao, P.trowel(f % 4), 12, 33); b.rect(18, 21, 3, 3, "#c8c4c0"); }
    else if (c.tarde) { pessoa(b, GENTE.macacao, P.measure(f % 2), 12, 33); }
    else { b.rect(10, 14, 6, 5, "#e8e4e0"); steam(b, 12, 12, f); }
    if (c.noite) grade(c, 0, 4, 32, 29, .6);
  } });

// ---------------- LAVANDERIA (32 px) ----------------
sala({ id: "lavanderia", label: "Lavanderia", cells: 2, group: "serviço", mode: "com",
  note: "2 espaços. Duas máquinas com tambor girando, varal de roupa e uma meia que sempre foge da fileira. Roda de dia e entardecer; de noite a máquina continua girando sozinha, com a luz azulada do visor.",
  draw(c, f, fase, n) {
    const b = c.b; wall(b, 0, 0, 32, 33, n === 0 ? "#cfe0e0" : n === 1 ? "#b8d8d8" : "#a8d0d4", n === 0 ? "#bcd0d0" : "#98c0c4", "tile"); floor(b, 0, 33, 32, 7, "#b8b0a0", "#98907c", "check"); b.rect(0, 0, 32, 1, "#6d6354");
    // varal
    b.rect(0, 5, 32, 1, "#8a8a96"); for (const [x, col, w] of [[3, "#c8664a", 4], [9, "#4f7fa0", 3], [14, "#f2eee0", 5], [21, "#e8c060", 3], [26, "#5f8a6a", 4]]) { b.rect(x, 6, w, 5, col); b.rect(x, 6, w, 1, mixc(col, "#fff", .3)); b.set(x + w - 1, 11, col); }
    const gt = (f % 4 == 3) ? 1 : 0; b.set(15, 12 + gt, "#9ac0e0");
    // máquinas
    for (let k = 0; k < 2; k++) { const x = 3 + k * 14; b.rect(x, 17, 12, 16, n === 2 ? "#e8e4e0" : "#d8d4cc"); b.rect(x, 17, 12, 1, "#ffffff"); b.rect(x + 11, 17, 1, 16, "#a8a49c"); b.rect(x, 32, 12, 1, "#8a8680"); b.rect(x + 1, 19, 4, 2, "#8a8a96"); b.set(x + 8, 20, "#e8c84c"); b.set(x + 10, 20, c.noite ? "#8fe0ff" : "#8fe0a0");
      b.disc(x + 6, 26, 4, "#4a5668"); b.disc(x + 6, 26, 3, "#9ac8d8"); const a = (f + k * 2) * Math.PI / 2; for (let i = 0; i < 3; i++) { const aa = a + i * 2.1; b.rect(x + 6 + Math.round(Math.cos(aa) * 2), 26 + Math.round(Math.sin(aa) * 2), 2, 2, ["#c8664a", "#e8c060", "#f2eee0"][(i + k) % 3]); } b.set(x + 4, 24, "#cfeef8"); c.lights.push({ x: x + 6, y: 26, r1: 2, r2: 12, col: "#9ac8e8" }); }
    if (n === 0) b.rect(15, 18, 2, 2, "#c8c4c0"); // balde no meio
    // meia fugitiva
    b.rect(16 + (f % 4 == 1 ? 1 : 0) + (f >> 2), 36, 3, 1, "#e8e4e0"); b.rect(18 + (f >> 2), 35, 1, 1, "#e8e4e0");
    if (n >= 1) { b.rect(0, 33, 32, 1, "#c8664a"); } if (n === 2) plant(b, 26, 33, 0, f, "#e8e4e0", "#5f8a6a");
    bulb(c, 16, 3, 0 + (n > 0 ? 1 : 0));
    if (c.dia) pessoa(b, GENTE.cuidadora, P.knead(f % 4), 15, 38, false);
    else if (c.tarde) anda(c, GENTE.morad2, 6, 40, 38, f);
  } });

// ---------------- SEGURANÇA (48 px) ----------------
sala({ id: "seguranca", label: "Central de segurança", cells: 3, group: "serviço", mode: "sub",
  note: "3 espaços. Parede de monitores com câmeras de verdade-ish (a quarta sempre mostra o gato), caneca de café e o vigia. De noite o vigia cochila e quem vigia é o gato.",
  draw(c, f, fase, n) {
    const b = c.b; subParede(c, 48, n);
    const feeds = [["#4a6a5a", "#cfc8a8"], ["#5a5a6a", "#e8e4e0"], ["#6a5a4a", "#8a8a96"]];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = 3 + i * 10, y = 8 + r * 9; b.rect(x, y, 9, 8, "#2b2a32"); b.rect(x + 1, y + 1, 7, 6, feeds[(i + r) % 3][0]); b.rect(x + 1, y + 5, 7, 2, feeds[(i + r) % 3][1]);
      const mx = x + 2 + ((f * (1 + (i + r) % 2) + i * 3) % 5); b.rect(mx, y + 3, 1, 3, "#1c1218"); b.set(mx, y + 2, "#f6d8bc"); c.lights.push({ x: x + 4, y: y + 4, r1: 0, r2: 6, col: "#9ac8b0" }); }
    cat(b, 33, 17 + 1, f, "sleep", "#d89a5c", "#a8683a"); b.rect(33, 25, 10, 1, "#1c1218"); // a quarta câmera mostra o gato
    b.rect(0, 25, 48, 3, n === 2 ? "#e8e4e0" : "#5a5a66"); b.rect(0, 25, 48, 1, "#8a8a96"); b.rect(2, 28, 44, 5, "#3a3a46");
    b.rect(8, 22, 4, 3, "#e8e4e0"); b.rect(12, 23, 1, 2, "#e8e4e0"); steam(b, 10, 21, f); // caneca
    for (let i = 0; i < 5; i++) b.rect(18 + i * 3, 23, 2, 2, ["#c8402c", "#e8c84c", "#5f8a6a", "#4f7fa0", "#8a8a96"][i]); // botões
    if (c.noite) { cadeira(b, 24, 38, false); pessoa(b, GENTE.vigia, P.nap(f % 4), 24, 38, false); zzz(b, 22, 16, f); }
    else { cadeira(b, 24, 38, false); pessoa(b, GENTE.vigia, P.watch(f % 4), 24, 38, false); }
  } });

// ---------------- CRECHE (64 px) ----------------
sala({ id: "creche", label: "Creche", cells: 4, group: "serviço", mode: "com",
  note: "4 espaços. Tapete de EVA, torre de blocos que balança, móbile girando e a cuidadora de plantão. De dia as crianças brincam, ao entardecer os pais buscam, de noite fica o ursinho de guarda e uma luz de tomada.",
  draw(c, f, fase, n) {
    const b = c.b; wall(b, 0, 0, 64, 33, n === 0 ? "#f0e0b0" : n === 1 ? "#d8ecd0" : "#f0d8e0", n === 0 ? "#e0d098" : n === 1 ? "#c0dcb8" : "#e0c0cc", "dots");
    floor(b, 0, 33, 64, 7, "#d8c8a8", "#c0b08c", "wood"); b.rect(0, 0, 64, 1, "#6d6354");
    // tapete de EVA em peças coloridas
    const cs = ["#c8664a", "#4f7fa0", "#e8c060", "#5f8a6a"]; for (let i = 0; i < 12; i++) b.rect(8 + i * 4, 34, 4, 5, cs[(i + (n)) % 4]), b.rect(8 + i * 4, 34, 4, 1, "#f2eee0"); b.rect(8, 38, 48, 1, "#2b2024"); 
    // janela e móbile
    win(c, 40, 6, 16, 14, { curtain: "#e8a0a0", seed: 8, curtainW: 2 }); if (n >= 1) { b.rect(14, 3, 1, 5, "#8a8a96"); for (let i = 0; i < 3; i++) { const dx = [-3, 0, 3][(i + (f >> 1)) % 3]; b.rect(14 + dx - 1, 8 + (i % 2), 3, 3, cs[i]); b.set(14 + dx, 7, "#8a8a96"); } }
    // estante com bichos de pelúcia
    b.rect(2, 12, 14, 1, "#8a5a3c"); b.rect(2, 22, 14, 1, "#8a5a3c"); b.rect(3, 6, 4, 6, "#c8a070"); b.rect(3, 6, 4, 1, "#e0c090"); b.rect(2, 5, 2, 2, "#c8a070"); b.rect(6, 5, 2, 2, "#c8a070"); b.set(4, 8, "#1c1218"); b.set(6, 8, "#1c1218"); b.rect(9, 8, 5, 4, "#e8a0a0"); b.rect(10, 6, 3, 2, "#e8a0a0"); b.set(10, 7, "#1c1218");
    for (let i = 0; i < 4; i++) b.rect(3 + i * 3, 17, 3, 5, cs[(i + 1) % 4]); // livros
    // torre de blocos que balança
    const wob = (f % 4 == 1 ? 1 : f % 4 == 3 ? -1 : 0); for (let i = 0; i < 5; i++) { b.rect(46 + wob * (i > 2 ? 1 : 0), 33 - (i + 1) * 3, 5, 3, cs[i % 4]); b.rect(46 + wob * (i > 2 ? 1 : 0), 33 - (i + 1) * 3, 5, 1, mixc(cs[i % 4], "#fff", .35)); }
    if (n === 2) { b.rect(0, 2, 64, 1, "#e0b860"); picture(b, 24, 7, 8, 6, "sol", n); }
    bulb(c, 28, 2, n === 0 ? 1 : n);
    // gente
    if (c.dia) { pessoa(b, GENTE.cuidadora, P.stand(f % 4), 14, 38, false); pessoa(b, GENTE.crianca, P.sit(f % 4), 28, 38, false); pessoa(b, GENTE.morad3, P.sit((f + 2) % 4), 38, 38, true); b.rect(32, 36, 3, 2, cs[0]); }
    else if (c.tarde) { pessoa(b, GENTE.cuidadora, P.wave(f % 4), 16, 38, false); anda(c, GENTE.escr3, 70, 26, 38, f); pessoa(b, GENTE.crianca, P.stand(f % 4), 32, 38, true); }
    else { b.rect(30, 30, 6, 4, "#c8a070"); b.rect(31, 28, 4, 2, "#c8a070"); b.set(32, 29, "#1c1218"); b.set(34, 29, "#1c1218"); /* ursinho */ b.rect(58, 26, 3, 3, "#ffe9a8"); c.lights.push({ x: 59, y: 27, r1: 1, r2: 22, col: "#ffd9a0" }); }
  } });
