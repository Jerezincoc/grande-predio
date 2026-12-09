// Build dos sprites: executa o gerador (engine.js + scenes.js + salas/*.js) e exporta
//   public/sprites/<id>.png     folha da sala: colunas = 8 quadros, linhas = fase*3 + nível
//   public/sprites/atlas.json   metadados (tamanhos, linhas, quadros)
//   public/sprites/atlas.js     o mesmo JSON como script, para a página de conferência abrir por file://
// Uso: npm run sprites   (opcional: node tools/sprites/build.mjs <id> para uma sala só)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePNG, hexRGB } from './png.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(dir, '../../public/sprites');
fs.mkdirSync(out, { recursive: true });

const files = ['engine.js', 'scenes.js', ...fs.readdirSync(path.join(dir, 'salas')).filter((f) => f.endsWith('.js')).sort().map((f) => 'salas/' + f)];
const src = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');
const G = new Function(`${src}\nreturn { ROOMS, FR, PH, NIV, NV, SHEETS, Buf, person, P, WORKER };`)();
const only = process.argv[2];

function toRGBA(bufs, w, h, cols, rows) {
  const W = w * cols, H = h * rows, px = new Uint8Array(W * H * 4);
  bufs.forEach((b, i) => {
    const ox = (i % cols) * w, oy = Math.floor(i / cols) * h;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const c = b.d[y * b.w + x]; if (!c) continue;
      const [r, g, bl] = hexRGB(c), o = ((oy + y) * W + ox + x) * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = bl; px[o + 3] = 255;
    }
  });
  return { W, H, px };
}

const atlas = { frames: G.FR, fases: G.PH, niveis: G.NIV, variantes: G.NV, salas: {}, folhas: {} };
let total = 0;
for (const r of G.ROOMS) {
  if (only && r.id !== only) continue;
  const bufs = [];
  // linhas da folha: ((variante * fases) + fase) * níveis + nível; colunas = quadros
  for (let v = 0; v < r.variantes; v++) for (let p = 0; p < G.PH.length; p++) for (let l = 0; l < G.NIV; l++) for (let f = 0; f < G.FR; f++) bufs.push(r.draw(f, G.PH[p], l, v));
  const { W, H, px } = toRGBA(bufs, r.w, r.h, G.FR, r.variantes * G.PH.length * G.NIV);
  fs.writeFileSync(path.join(out, r.id + '.png'), encodePNG(W, H, px));
  atlas.salas[r.id] = { rotulo: r.label, w: r.w, h: r.h, espacos: r.cells, andares: r.floors, variantes: r.variantes, grupo: r.group, nota: r.note };
  total++;
}
for (const s of G.SHEETS) { // folhas soltas (pedreiros, etc.)
  if (only && s.id !== only) continue;
  const bufs = s.draw();
  const { W, H, px } = toRGBA(bufs, s.w, s.h, s.cols, Math.ceil(bufs.length / s.cols));
  fs.writeFileSync(path.join(out, s.id + '.png'), encodePNG(W, H, px));
  atlas.folhas[s.id] = { rotulo: s.label, w: s.w, h: s.h, cols: s.cols, linhas: s.rows, nota: s.note };
  total++;
}
if (!only) {
  fs.writeFileSync(path.join(out, 'atlas.json'), JSON.stringify(atlas, null, 1));
  fs.writeFileSync(path.join(out, 'atlas.js'), 'window.ATLAS=' + JSON.stringify(atlas) + ';\n');
}
console.log(`sprites: ${total} folhas em ${path.relative(process.cwd(), out)}`);
