// ===== LOBBY (6) e ÁREA VERDE (3) =====
// ---------------- LOBBY (96 px) ----------------
sala({ id: "lobby", label: "Lobby", cells: 6, group: "térreo", mode: "lob",
  note: "6 espaços, só no térreo. Porta de vidro para a rua, elevador com cabine que abre e fecha, balcão do porteiro, caixas de correio e mural. O elevador está sempre 'chegando' e o porteiro cochila à noite. Nível 2 tem painel de azulejo no estilo de Athos Bulcão.",
  draw(c, f, fase, n) {
    const b = c.b;
    // parede + painel
    wall(b, 0, 0, 96, 33, n === 0 ? "#d8cdb4" : n === 1 ? "#cfc0a0" : "#d8cdb4", n === 0 ? "#c8bca0" : n === 1 ? "#bfae8a" : "#c8bca0", n === 0 ? "grain" : n === 1 ? "stripe" : "grain");
    if (n === 2) for (let y = 4; y < 33; y++) for (let x = 24; x < 40; x++) b.set(x, y, ((((x - 24) >> 2) + ((y - 4) >> 2)) % 3 == 0) ? "#c8664a" : (((x - 24) >> 2) + ((y - 4) >> 2)) % 3 == 1 ? "#4f7fa0" : "#f2eee0");
    floor(b, 0, 33, 96, 7, n === 0 ? "#bfb4a0" : n === 1 ? "#e8e0d0" : "#f2eee0", n === 0 ? "#a89c88" : n === 1 ? "#a89c88" : "#2b2024", n === 0 ? "conc" : "check"); b.rect(0, 0, 96, 1, "#6d6354");
    // porta de vidro para a rua (esquerda)
    win(c, 3, 6, 21, 27, { frame: "#3a3a46", seed: 4, nobar: false });
    b.rect(2, 4, 23, 2, n === 2 ? "#e0b860" : "#3a3a46"); for (let i = 0; i < 4; i++) b.rect(4 + i * 5, 3, 3, 1, "#c8664a"); // brise
    for (let x = 3; x < 24; x++) b.set(x, 33 - 1, c.noite ? "#2a2440" : "#8a7d6a"); // calçada vista pela porta
    b.rect(11, 17, 1, 4, "#e8e4e0"); b.rect(14, 17, 1, 4, "#e8e4e0"); // puxadores
    // elevador
    const open = (f % 8) >= 3 && (f % 8) <= 5, ow = open ? 8 : ((f % 8) == 2 || (f % 8) == 6 ? 4 : 0);
    b.rect(44, 8, 16, 25, n === 2 ? "#e0b860" : "#8a8a96"); b.rect(44, 8, 16, 1, "#e0e0ea"); b.rect(46, 11, 12, 22, "#2b2024"); b.rect(47, 12, 10, 21, "#fff0c0");
    b.rect(47, 12, 5 - ow / 2, 21, "#a8a8b4"); b.rect(57 - (5 - ow / 2), 12, 5 - ow / 2, 21, "#a8a8b4"); b.rect(47, 12, 1, 21, "#cfcfd8"); b.rect(56, 12, 1, 21, "#8a8a96");
    for (let i = 0; i < 4; i++) b.rect(47 + i * 3, 9, 2, 1, (i === (f >> 1) % 4) ? "#ffd36b" : "#5a4a3a"); // indicador de andar
    b.rect(62, 20, 2, 3, "#2b2024"); b.set(62, 21, "#ffd36b"); // botão
    if (ow >= 4 && (c.dia || c.tarde)) c.lamp(52, 24, 4, 16, "#fff0c0");
    b.rect(40, 14, 3, 3, "#f2eee0"); b.set(41, 15, "#c8402c"); // aviso 'fora de serviço' (o elevador está funcionando)
    // caixas de correio
    b.rect(66, 8, 14, 14, "#6a6a76"); b.rect(66, 8, 14, 1, "#8a8a96"); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { b.rect(67 + i * 3, 10 + j * 4, 2, 3, n === 2 ? "#e0b860" : "#b0b0bc"); b.set(67 + i * 3, 10 + j * 4, "#fff"); }
    b.rect(76, 16, 2, 3, "#f2eee0"); b.rect(75, 15, 3, 1, "#c8c4bc"); b.rect(77, 19 + (f % 4 == 2 ? 1 : 0), 2, 1, "#f2eee0"); // carta que não cabe
    // mural de avisos
    b.rect(82, 7, 11, 14, "#8a6a40"); b.rect(83, 8, 9, 12, "#c8a870"); b.rect(84, 9, 3, 4, "#f2eee0"); b.rect(88, 9, 3, 3, "#e8c84c"); b.rect(84, 14, 4, 4, "#f2eee0"); b.rect(89, 14, 2, 5, "#e8a0a0"); b.set(85, 10, "#c8402c"); b.set(85, 15, "#2b2024");
    // balcão do porteiro
    bancada(c, 64, 26, 30, n); b.rect(66, 18, 6, 3, "#8a6a40"); b.rect(67, 17 - 1, 4, 1, "#c8c4c0"); // rádio
    if (c.lit) for (let i = 0; i < 2; i++) { const k = (f + i * 3) % 6; b.set(70 + (k % 3), 15 - k % 4, "#ffd36b"); }
    cat(b, 82, 14, f, "sleep", "#8a8a96", "#5a5a66"); b.rect(80, 24, 15, 1, "#f2eee0");
    // planta que cresceu de lado
    plant(b, 28, 33, 7, f, "#c8664a", "#5f8a6a"); b.rect(33, 20, 6, 1, "#4a7a5a"); b.rect(38, 19, 3, 3, "#5f8a6a");
    // banco
    b.rect(30, 27, 12, 2, "#6a4228"); b.rect(30, 27, 12, 1, "#8a5a3c"); b.rect(31, 29, 2, 4, "#4a2e22"); b.rect(39, 29, 2, 4, "#4a2e22");
    // luz
    if (n === 0) { bulb(c, 30, 4, 0); bulb(c, 76, 4, 0); } else { bulb(c, 34, 3, n); bulb(c, 76, 3, n); }
    if (n === 2) { b.rect(0, 2, 96, 1, "#e0b860"); }
    // gente
    if (c.dia) { pessoa(b, GENTE.porteiro, P.stand(f % 4), 78, 33, true); anda(c, GENTE.escr3, 8, 52, 36, f); anda(c, GENTE.clientC, 100, 42, 38, f, 8); }
    else if (c.tarde) { pessoa(b, GENTE.porteiro, P.wave(f % 4), 78, 33, true); anda(c, GENTE.escr1, 14, 60, 36, f); anda(c, GENTE.morad2, 100, 56, 38, f); anda(c, GENTE.morad3, 8, 40, 38, (f + 4) % 8); }
    else { pessoa(b, GENTE.porteiro, P.nap(f % 4), 78, 33, true); zzz(b, 74, 10, f); anda(c, GENTE.morad1, 6, 44, 37, f); b.rect(26 + Math.round(38 * (f % 8) / 7) - 8, 31, 6, 2, "#e8c060"); }
  } });

// ---------------- ÁREA VERDE (48 px, sem parede de fundo: o céu aparece) ----------------
sala({ id: "verde", label: "Área verde", cells: 3, group: "térreo", mode: "out",
  note: "3 espaços, sem parede de fundo (pixels transparentes deixam ver o céu do prédio). Árvore que balança, banco, canteiro e, no nível 2, um laguinho com pato. De dia o jardineiro rega; ao entardecer um casal conversa e o pombo bica; de noite o poste acende e os vaga-lumes piscam.",
  draw(c, f, fase, n) {
    const b = c.b, sw = (f >> 1) % 2;
    // chão: terra seca (0), grama (1), grama + canteiros (2)
    for (let y = 34; y < 40; y++) for (let x = 0; x < 48; x++) b.set(x, y, n === 0 ? (((x * 5 + y * 3) % 7) ? "#8a7a60" : "#6a5a44") : ((x + y * 2) % 5 ? "#5f8a6a" : "#4a7a5a"));
    b.rect(0, 33, 48, 1, n === 0 ? "#6a5a44" : "#4a7a5a"); for (let x = 0; x < 48; x += 3) if (n >= 1) b.set(x, 33 - ((x * 7) % 3 == 0 ? 1 : 0), "#7aa882");
    // caminho de pedras
    for (let i = 0; i < 6; i++) b.rect(2 + i * 8, 36, 5, 2, "#cdbfa8"), b.rect(2 + i * 8, 36, 5, 1, "#e0d4bc");
    // árvore
    const tx = 30; b.rect(tx, 16, 4, 18, "#6a4a38"); b.rect(tx, 16, 1, 18, "#8a6a50"); b.rect(tx + 3, 16, 1, 18, "#4a3228"); b.line(tx + 3, 22, tx + 9, 17, "#6a4a38"); b.line(tx, 20, tx - 5, 15, "#6a4a38");
    const cr = n === 0 ? ["#8aa86a", "#6a8a4a", "#4a6a34"] : ["#7aa882", "#5f8a6a", "#3f6a4a"];
    if (n === 0) { b.disc(tx + 2 + sw, 10, 6, cr[1]); b.disc(tx - 4 + sw, 15, 4, cr[1]); } else { b.disc(tx + 2 + sw, 9, 8, cr[1]); b.disc(tx - 5 + sw, 14, 5, cr[1]); b.disc(tx + 10 + sw, 14, 5, cr[1]); }
    for (let i = 0; i < (n === 0 ? 8 : 18); i++) { const a = i * 2.4, r = 3 + (i * 5) % 6; b.set(Math.round(tx + 2 + sw + Math.cos(a) * r), Math.round(9 + Math.sin(a) * r * .8), cr[0]); b.set(Math.round(tx + 3 + sw + Math.cos(a + 1) * r), Math.round(11 + Math.sin(a) * r * .7), cr[2]); }
    if (n >= 1) for (let i = 0; i < 5; i++) b.set(tx - 6 + i * 4 + sw, 8 + (i * 5) % 9, i % 2 ? "#e8806a" : "#f2eee0");
    // poste de luz
    b.rect(4, 12, 2, 22, "#3a3a46"); b.rect(2, 10, 6, 3, "#3a3a46"); b.rect(3, 13, 4, 2, c.noite || c.tarde ? "#fff0b8" : "#cfc8b0"); c.lights.push({ x: 5, y: 14, r1: 4, r2: c.noite ? 30 : 12, col: "#ffe0a0" });
    // banco
    b.rect(12, 28, 14, 2, "#8a5a3c"); b.rect(12, 28, 14, 1, "#b07a52"); b.rect(12, 24, 14, 1, "#8a5a3c"); b.rect(12, 25, 14, 1, "#6a4228"); b.rect(13, 30, 2, 4, "#3a3a46"); b.rect(23, 30, 2, 4, "#3a3a46"); b.rect(12, 24, 1, 6, "#3a3a46"); b.rect(25, 24, 1, 6, "#3a3a46");
    if (n === 0) { b.rect(17, 28, 2, 2, "#2b2024"); b.rect(17, 24, 2, 2, "#2b2024"); } // ripa faltando
    // canteiro
    if (n >= 1) for (let i = 0; i < 4; i++) { b.rect(40 + (i % 2) * 4 - 0, 30 + (i >> 1) * 2, 3, 2, "#6a4a38"); b.rect(40 + (i % 2) * 4, 27 + (i >> 1) * 2, 1, 3, "#4a7a5a"); b.set(40 + (i % 2) * 4, 26 + (i >> 1) * 2 + ((f + i) % 2 ? 0 : 0), ["#e8806a", "#e8c84c", "#c85ac8", "#f2eee0"][i]); }
    if (n === 2) { b.rect(1, 33, 12, 5, "#2a5a6a"); b.rect(1, 33, 12, 1, "#8acad8"); b.rect(2, 34, 10, 3, "#3a7a8a"); for (let i = 0; i < 2; i++) b.set(3 + ((f * 2 + i * 5) % 8), 35, "#cfe8f0"); // pato
      const dx = 4 + Math.round(4 + 3 * Math.sin(f / 2)); b.rect(dx, 32, 4, 2, "#f2eee0"); b.rect(dx + 3, 30, 2, 2, "#6aa86a"); b.set(dx + 5, 31, "#e8a040"); b.set(dx + 4, 30, "#1c1218"); }
    // gente
    if (c.dia) { pessoa(b, GENTE.jard, P.water(f % 4), 40, 36, true); b.rect(32 + 0, 33 - 6, 0, 0, "#000"); for (let i = 0; i < 4; i++) b.set(35 - ((f + i) % 4) * 1, 33 + ((f + i) % 3) - 3 + 3 + i % 2, "#9ac8e8"); b.rect(43, 28, 4, 3, "#4f7fa0"); }
    else if (c.tarde) { pessoa(b, GENTE.morad1, P.cross(f % 4), 16, 33, false); pessoa(b, GENTE.morad2, P.stand((f + 1) % 4), 21, 33, true); pombo(b, 36, 31 + 0, f, "bica"); }
    else { cat(b, 14, 17, f, "sleep", "#8a8a96", "#5a5a66"); b.rect(14, 23, 12, 1, "#3a2a22"); for (let i = 0; i < 6; i++) { const x = 8 + (i * 7 + f * (i % 2 ? 1 : 2)) % 36, y = 10 + (i * 5 + f) % 22; if ((i + f) % 3) { b.set(x, y, "#ffd36b"); c.lights.push({ x, y, r1: 1, r2: 6, col: "#ffe080" }); } } }
  } });
