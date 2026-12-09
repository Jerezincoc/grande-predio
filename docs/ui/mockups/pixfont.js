// Prumo: fonte pixel 5x7 (só maiúsculas) + ícones 9x9, desenhados por código.
// Usa Buf/mixc de tools/sprites/engine.js. Sem imagens, sem fontes externas.
const G = {};
(function () {
  const t = (s) => s.split('/');
  const d = {
    A:'01110/10001/10001/11111/10001/10001/10001', B:'11110/10001/10001/11110/10001/10001/11110',
    C:'01110/10001/10000/10000/10000/10001/01110', D:'11110/10001/10001/10001/10001/10001/11110',
    E:'11111/10000/10000/11110/10000/10000/11111', F:'11111/10000/10000/11110/10000/10000/10000',
    G:'01110/10001/10000/10111/10001/10001/01111', H:'10001/10001/10001/11111/10001/10001/10001',
    I:'01110/00100/00100/00100/00100/00100/01110', J:'00111/00010/00010/00010/00010/10010/01100',
    K:'10001/10010/10100/11000/10100/10010/10001', L:'10000/10000/10000/10000/10000/10000/11111',
    M:'10001/11011/10101/10101/10001/10001/10001', N:'10001/11001/10101/10011/10001/10001/10001',
    O:'01110/10001/10001/10001/10001/10001/01110', P:'11110/10001/10001/11110/10000/10000/10000',
    Q:'01110/10001/10001/10001/10101/10010/01101', R:'11110/10001/10001/11110/10100/10010/10001',
    S:'01111/10000/10000/01110/00001/00001/11110', T:'11111/00100/00100/00100/00100/00100/00100',
    U:'10001/10001/10001/10001/10001/10001/01110', V:'10001/10001/10001/10001/10001/01010/00100',
    W:'10001/10001/10001/10101/10101/11011/10001', X:'10001/10001/01010/00100/01010/10001/10001',
    Y:'10001/10001/01010/00100/00100/00100/00100', Z:'11111/00001/00010/00100/01000/10000/11111',
    '0':'01110/10001/10011/10101/11001/10001/01110', '1':'00100/01100/00100/00100/00100/00100/01110',
    '2':'01110/10001/00001/00010/00100/01000/11111', '3':'11110/00001/00001/01110/00001/00001/11110',
    '4':'00010/00110/01010/10010/11111/00010/00010', '5':'11111/10000/11110/00001/00001/10001/01110',
    '6':'00110/01000/10000/11110/10001/10001/01110', '7':'11111/00001/00010/00100/01000/01000/01000',
    '8':'01110/10001/10001/01110/10001/10001/01110', '9':'01110/10001/10001/01111/00001/00010/01100',
    '.':'00000/00000/00000/00000/00000/00000/00100', ',':'00000/00000/00000/00000/00000/00100/01000',
    ':':'00000/00100/00000/00000/00000/00100/00000', '!':'00100/00100/00100/00100/00100/00000/00100',
    '?':'01110/10001/00001/00010/00100/00000/00100', '+':'00000/00100/00100/11111/00100/00100/00000',
    '-':'00000/00000/00000/11111/00000/00000/00000', '/':'00001/00001/00010/00100/01000/10000/10000',
    '%':'11001/11010/00010/00100/01000/01011/10011', '×':'00000/00000/10001/01010/00100/01010/10001',
    '(':'00010/00100/01000/01000/01000/00100/00010', ')':'01000/00100/00010/00010/00010/00100/01000',
    '·':'00000/00000/00000/00100/00000/00000/00000', "'":'00100/00100/01000/00000/00000/00000/00000',
    'º':'01100/10010/10010/01100/00000/00000/00000', 'ª':'01100/00010/01110/01010/00000/00000/00000',
    ' ':'00000/00000/00000/00000/00000/00000/00000'
  };
  for (const k in d) G[k] = t(d[k]);
})();
const ACC = { acute: ['00010', '00100'], grave: ['01000', '00100'], circ: ['00100', '01010'], tilde: ['01010', '10100'] };
const BASEACC = { 'Á':['A','acute'],'À':['A','grave'],'Â':['A','circ'],'Ã':['A','tilde'],'É':['E','acute'],'Ê':['E','circ'],
  'Í':['I','acute'],'Ó':['O','acute'],'Ô':['O','circ'],'Õ':['O','tilde'],'Ú':['U','acute'],'Ç':['C','ced'] };
// célula: 5 de largura, 10 de altura (2 de acento, 7 de corpo, 1 de cedilha); avanço 6
function drawGlyph(buf, x, y, ch, col) {
  let base = ch, acc = null;
  if (BASEACC[ch]) { base = BASEACC[ch][0]; acc = BASEACC[ch][1]; }
  const g = G[base] || G['?'];
  g.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') buf.set(x + i, y + 2 + j, col); }));
  if (acc === 'ced') buf.set(x + 2, y + 9, col);
  else if (acc) ACC[acc].forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') buf.set(x + i, y + j, col); }));
}
function textBuf(text, col, shadow) {
  const w = Math.max(1, text.length * 6 - 1), b = new Buf(w + (shadow ? 1 : 0), 10 + (shadow ? 1 : 0));
  [...text].forEach((ch, i) => {
    if (shadow) drawGlyph(b, i * 6 + 1, 1, ch, shadow);
    drawGlyph(b, i * 6, 0, ch, col);
  });
  return b;
}
// <span data-px="TEXTO" data-s="2">: vira canvas; cor = color do CSS do elemento
function px(el, text) {
  if (text != null) el.dataset.px = text;
  const s = +(el.dataset.s || 2), cs = getComputedStyle(el), col = cs.color;
  const hex = '#' + col.match(/\d+/g).slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('');
  const sh = el.dataset.sh ? el.dataset.sh : null;
  const b = textBuf(el.dataset.px.toUpperCase(), hex, sh);
  let c = el.querySelector('canvas');
  if (!c) { c = document.createElement('canvas'); el.textContent = ''; el.appendChild(c); }
  c.width = b.w; c.height = b.h;
  c.style.width = b.w * s + 'px'; c.style.height = b.h * s + 'px';
  el.setAttribute('role', 'text'); el.setAttribute('aria-label', el.dataset.px);
  b.draw(c.getContext('2d'));
}
function hydrate(root) { (root || document).querySelectorAll('[data-px]').forEach(e => px(e)); }

// ===== ícones 9x9 =====
const IC_PAL = { o:'#1c1218', a:'#ffd36b', A:'#c99a2e', w:'#fff0c4', b:'#6fa8c8', B:'#4f7fa0', W:'#c4e4f2', y:'#f2c230', Y:'#b8901c',
  p:'#e0a67a', P:'#b47a56', c:'#cdbfa8', C:'#a8997f', k:'#6d6354', t:'#c8664a', T:'#8a3a2a', g:'#5f8a6a', G:'#3e6048', r:'#e8742c', R:'#8a3a14', s:'#f3e2c4', n:'#2b2024' };
const ICONS = {
  moeda:   ['..ooooo..','.oawwwao.','oawaaaaAo','oawaoaaAo','oawaoaaAo','oawaoaaAo','oaaaaaaAo','.oAAAAAo.','..ooooo..'],
  gema:    ['...ooo...','..oWWbo..','.oWbbbBo.','oWbbbbBBo','oWbbbbBBo','.obbbBBo.','..obbBo..','...obBo..','....oo...'],
  energia: ['.....ooo.','....oaao.','...oawo..','..oawao..','.oaaaaaao','..ooaAo..','...oaAo..','...oAo...','...oo....'],
  estrela: ['....o....','...owo...','...oao...','oooowaooo','oawaaaaAo','.oaaaaAo.','..oaaAo..','..oaoAo..','..oo.oo..'],
  capacete:['..ooooo..','.oywwyyo.','oyywyyyYo','oyyyyyyYo','oyyyyyyYo','ooooooooo','oYYYYYYYo','.ooooooo.','.........'],
  sol:     ['....a....','.a..a..a.','..oaaao..','.aoaaaoa.','aaoaaaoaa','.aoaaaoa.','..oaaao..','.a..a..a.','....a....'],
  lua:     ['..oooo...','.ossssso.','osscooooo','ossco....','ossco....','ossco....','osscoooo.','.osscccco','..ooooooo'],
  poente:  ['.........','..a.a.a..','...aaa...','.aaaaaaa.','tttttttt.','.tTtTtTt.','.........','tttttttt.','.........'],
  martelo: ['.ooooo...','occcccco.','occccccco','ookkoccco','.okko.ooo','.okko....','.okko....','.okko....','..oo.....'],
  predio:  ['.ooooooo.','occcccccco','ocaoccaoc','occccccco','ocaoccaoc','occccccco','ocaoccaoc','occcoocco','ooooooooo'],
  engrenagem:['....o....','.o.ooo.o.','.occcco..','..occco..','ooccooccoo','..occco..','.occcco..','.o.ooo.o.','....o....'],
  cadeado: ['..oooo...','.oCccCo..','.oC..Co..','ooooooooo','oaaaaaaAo','oaaoooaAo','oaaaoaaAo','oAAAAAAAo','ooooooooo'],
  mais:    ['.........','....o....','...oao...','.ooowooo.','oaaaaaaAo','.oooAooo.','...oAo...','....o....','.........'],
  check:   ['.........','........o','.......og','......ogo','o....ogo.','go..ogo..','.go.ogo..','..ogGo...','...oo....'],
  seta:    ['....o....','...oao...','..oaaao..','.oaaaaao.','ooooaoooo','...oao...','...oao...','...oAo...','...ooo...'],
  som:     ['....o....','...oco...','ooooco.o.','occccco.o','occccco.o','ooooco.o.','...oco...','....o....','.........'],
  gente:   ['...ooo...','..opppo..','..opppo..','...oPo...','.ooooooo.','oBbbbbbBo','oBbbbbbBo','oBBoooBBo','.oo...oo.'],
  aviso:   ['....o....','...oao...','..oaaao..','..oaoao..','.oaaoaao.','.oaaaaao.','oaaaoaaao','oAAAAAAAo','ooooooooo']
};
function iconBuf(name, pal) {
  const rows = ICONS[name], b = new Buf(9, 9);
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') b.set(i, j, (pal && pal[ch]) || IC_PAL[ch]); }));
  return b;
}
// <i data-ic="moeda" data-s="2">
function icon(el) {
  const s = +(el.dataset.s || 2), b = iconBuf(el.dataset.ic);
  let c = el.querySelector('canvas');
  if (!c) { c = document.createElement('canvas'); el.appendChild(c); }
  c.width = 9; c.height = 9; c.style.width = 9 * s + 'px'; c.style.height = 9 * s + 'px';
  b.draw(c.getContext('2d'));
}
function hydrateIcons(root) { (root || document).querySelectorAll('[data-ic]').forEach(icon); }
function hydrateAll(root) { hydrate(root); hydrateIcons(root); }

// número curto em pt-BR: 999 · 1.234 · 12,5 mil · 3,40 mi · bi · tri
function fmt(n) {
  const u = [[1e12, 1e12, ' tri'], [1e9, 1e9, ' bi'], [1e6, 1e6, ' mi'], [1e5, 1e3, ' mil']];
  for (const [v, dv, s] of u) if (n >= v) { const x = n / dv; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + s; }
  return Math.floor(n).toLocaleString('pt-BR');
}
