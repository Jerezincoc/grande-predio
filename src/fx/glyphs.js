// Fonte de números 3×5 para os "+12" flutuantes. Pixel puro, sem texto do navegador.
const G = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  '+': '000010111010000', ',': '000000000010100', '-': '000000111000000', ' ': '000000000000000',
  m: '000111111101101', i: '010000010010010', l: '110010010010111', b: '100100110101110', t: '010111010010011', r: '000110100100100',
};
export const glyphWidth = (s) => [...s].length * 4 - 1;

/** Desenha `text` em (x, y) com contorno de 1 px (cor `edge`). */
export function drawGlyphs(ctx, text, x, y, color, edge) {
  const paint = (ox, oy, col) => {
    ctx.fillStyle = col;
    let cx = x + ox;
    for (const ch of text) {
      const g = G[ch] ?? G[' '];
      for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3), y + oy + Math.floor(i / 3), 1, 1);
      cx += 4;
    }
  };
  if (edge) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) paint(ox, oy, edge);
  paint(0, 0, color);
}
