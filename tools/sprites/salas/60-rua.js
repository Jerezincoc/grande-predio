// ===== rua: passantes, carros, poste, árvore, banco, lixeira e vira-lata =====
// Duas folhas (3 fases cada, luz AMB.out). O renderer coloca tudo na calçada e na rua em volta do prédio.
//   passantes.png  26×32, 8 quadros (colunas); linha = pessoa*3 + fase
//   rua.png        32×32, 8 objetos (colunas); linha = fase
const RUA_GENTE = [
  civ({ skin: 1, style: "curly", hair: "#3a2a22", top: "#e8a0a0", pant: "#4a5a7a", glasses: true, fixed: true }),
  civ({ skin: 2, style: "short", hair: "#1c1218", top: "#e8c060", pant: "#5a4a40", fixed: true }),
  civ({ skin: 3, style: "white", hair: "#e8e4e0", top: "#a8b4c0", pant: "#6a5a4a", mustache: true, fixed: true }),
  civ({ skin: 0, style: "bun", hair: "#a8602c", top: "#4f7fa0", pant: "#3a3a4a", fixed: true }),
  civ({ skin: 2, style: "bald", hair: "#e8e4e0", top: "#7a8a6a", pant: "#5a5a50", mustache: true, fixed: true }),
  civ({ skin: 1, style: "short", hair: "#2b2024", top: "#c8664a", pant: "#2b2a3a", fixed: true }),
];
function ruaLuz(b, fase, lights) { const [amb, k] = AMB.out[fase]; light(b, lights || [], amb, k); return b; }
function sacolaMao(b, bx, by, col) { b.rect(bx, by, 4, 5, col); b.rect(bx, by, 4, 1, mixc(col, "#fff", .35)); b.rect(bx + 3, by, 1, 5, mixc(col, "#1c1218", .3)); b.set(bx + 1, by - 1, "#5a4e44"); b.set(bx + 2, by - 1, "#5a4e44"); }
SHEETS.push({ id: "passantes", label: "Passantes da calçada", w: 26, h: 32, cols: 8, rows: RUA_GENTE.length * 3,
  note: "6 pessoas andando para a direita (o renderer espelha), 3 fases. 8 quadros em colunas; linha = pessoa*3 + fase. Um leva sacola, outra o celular.",
  draw() {
    const out = [];
    RUA_GENTE.forEach((st, k) => { for (const fase of PH) for (let q = 0; q < 8; q++) {
      const b = person(st, k === 1 ? Object.assign(P.walk(q % 4), { aF: [3, 1, 4, 5] }) : P.walk(q % 4));
      if (k === 0) sacolaMao(b, 16, 22 + (q % 2 ? 0 : 1), "#c8a070");
      if (k === 3) { b.rect(15, 19, 2, 3, "#2b2024"); b.set(15, 19, "#8fe0a0"); }
      out.push(ruaLuz(b, fase, []));
    } });
    return out;
  } });

function _poste(b, lit) {
  b.rect(14, 8, 3, 23, "#4a4a56"); b.rect(14, 8, 1, 23, "#6a6a76"); b.rect(12, 28, 7, 3, "#3a3a46"); b.rect(13, 27, 5, 1, "#5a5a66");
  b.rect(14, 5, 8, 2, "#4a4a56"); b.rect(14, 5, 8, 1, "#6a6a76");
  b.rect(20, 7, 5, 2, "#3a3a46"); b.rect(21, 9, 3, 1, lit ? "#fff0b8" : "#8a8070"); b.rect(20, 8, 5, 1, lit ? "#ffd36b" : "#a89c88");
}
function _arvore(b) {
  b.rect(14, 16, 4, 14, "#6a4a38"); b.rect(14, 16, 1, 14, "#8a6a50"); b.rect(17, 16, 1, 14, "#4a3226"); b.rect(12, 29, 8, 2, "#8a7a68");
  const g = ["#3f6a52", "#5f8a6a", "#7aa882"];
  const R = _rng(77);
  for (let k = 0; k < 70; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * 10; const x = Math.round(16 + Math.cos(a) * d), y = Math.round(10 + Math.sin(a) * d * .75); b.rect(x, y, 2, 2, g[(k + (y < 8 ? 2 : y > 13 ? 0 : 1)) % 3 === 1 ? 1 : (y < 9 ? 2 : y > 13 ? 0 : 1)]); }
  for (let k = 0; k < 6; k++) b.set(7 + Math.floor(R() * 18), 5 + Math.floor(R() * 12), "#f2a0b0"); // flores de ipê
  b.line(16, 18, 11, 13, "#6a4a38"); b.line(17, 18, 21, 12, "#6a4a38");
}
function _banco(b) {
  b.rect(8, 16, 16, 2, "#a8803c"); b.rect(8, 16, 16, 1, "#d8a85c"); b.rect(8, 20, 16, 2, "#8a6a30"); b.rect(8, 19, 16, 1, "#6a4a20");
  b.rect(9, 18, 2, 8, "#8a8478"); b.rect(21, 18, 2, 8, "#8a8478"); b.rect(9, 18, 1, 8, "#cdbfa8"); b.rect(8, 25, 4, 1, "#6d6354"); b.rect(20, 25, 4, 1, "#6d6354");
  b.rect(8, 12, 16, 2, "#a8803c"); b.rect(8, 12, 16, 1, "#d8a85c"); b.rect(9, 14, 2, 3, "#8a8478"); b.rect(21, 14, 2, 3, "#8a8478");
}
function _lixeira(b) { b.rect(12, 18, 7, 11, "#5a8a6a"); b.rect(12, 18, 7, 1, "#8ab89a"); b.rect(11, 17, 9, 2, "#3a6a50"); for (let j = 21; j < 28; j += 2) b.rect(13, j, 5, 1, "#3a6a50"); b.rect(18, 18, 1, 11, "#3a6a50"); b.rect(13, 29, 2, 2, "#2b2024"); b.rect(16, 29, 2, 2, "#2b2024"); b.rect(13, 15, 3, 2, "#e8e4e0"); b.set(16, 14, "#c8402c"); }
function _vira(b, f) { // vira-lata caramelo cochilando
  const c = "#d89a5c", d = "#a8683a", l = "#f0c890";
  b.rect(9, 22, 13, 5, c); b.rect(9, 26, 13, 1, d); b.rect(10, 22, 11, 1, l); b.rect(7, 23, 5, 4, c); b.rect(6, 24, 2, 3, l); b.set(5, 25, "#1c1218"); b.set(8, 24, "#1c1218"); b.rect(9, 21, 3, 2, d);
  b.rect(21, 24, 3, 2, c); b.rect(22 + (f % 2), 22, 2, 2, c); b.rect(10, 27, 3, 1, d); b.rect(18, 27, 3, 1, d);
}
function _carro(b, k, lit) {
  const cores = [["#c8664a", "#e8886a", "#8a3f33"], ["#f2eee0", "#ffffff", "#c8bca0"], ["#e8c84c", "#fff0a0", "#a8883c"]][k];
  const [c, hi, lo] = cores;
  if (k === 1) { // kombi: caixa, teto branco, faixa azul
    b.rect(3, 12, 26, 14, c); b.rect(3, 12, 26, 2, hi); b.rect(3, 18, 26, 3, "#4f7fa0"); b.rect(3, 24, 26, 2, lo); b.rect(4, 14, 4, 4, "#9ac0c8"); b.rect(10, 14, 6, 4, "#9ac0c8"); b.rect(18, 14, 5, 4, "#9ac0c8"); b.rect(24, 14, 4, 4, "#86bccb");
    b.rect(2, 20, 1, 4, "#c8c4c0"); b.rect(29, 21, 1, 3, lit ? "#ffe08a" : "#c8c0a8"); b.rect(2, 18, 1, 2, lit ? "#e03c2c" : "#a8403c");
  } else { // fusca/sedã: capô baixo, cabine arredondada
    b.rect(3, 19, 26, 7, c); b.rect(3, 19, 26, 1, hi); b.rect(3, 25, 26, 1, lo); b.rect(8, 14, 14, 5, c); b.rect(9, 13, 12, 1, c); b.rect(9, 14, 12, 1, hi); b.rect(10, 15, 4, 4, "#9ac0c8"); b.rect(15, 15, 6, 4, "#9ac0c8"); b.set(21, 15, "#9ac0c8");
    b.rect(2, 20, 1, 4, "#c8c4c0"); b.rect(29, 21, 1, 3, lit ? "#ffe08a" : "#c8c0a8"); b.rect(2, 21, 1, 2, lit ? "#e03c2c" : "#a8403c");
    if (k === 2) { b.rect(13, 12, 4, 2, "#f2eee0"); b.rect(14, 12, 2, 1, "#2b2024"); }
  }
  for (const wx of [8, 22]) { b.disc(wx, 26, 3, "#2b2024"); b.disc(wx, 26, 1, "#8a8a96"); }
  b.rect(3, 27, 26, 1, "#1c1218");
}
SHEETS.push({ id: "rua", label: "Rua: poste, árvore, banco, carros", w: 32, h: 32, cols: 8, rows: 3,
  note: "8 objetos (colunas): poste, árvore em flor, banco, fusca, kombi, táxi, lixeira, vira-lata caramelo. Linhas = dia, entardecer, noite. Carros olham para a direita; faróis e lanterna acendem fora do dia.",
  draw() {
    const out = [];
    for (const fase of PH) {
      const lit = fase !== "dia";
      const mk = (fn, lights) => { const b = new Buf(32, 32); fn(b); b.outline(.45); return ruaLuz(b, fase, lights); };
      out.push(mk((b) => _poste(b, lit), lit ? [{ x: 22, y: 10, r1: 2, r2: 12, col: "#ffd9a0" }] : []));
      out.push(mk(_arvore)); out.push(mk(_banco));
      for (let k = 0; k < 3; k++) out.push(mk((b) => _carro(b, k, lit), lit ? [{ x: 29, y: 22, r1: 2, r2: 9, col: "#ffe9a8" }] : []));
      out.push(mk(_lixeira));
      out.push(mk((b) => _vira(b, 0)));
    }
    return out;
  } });
