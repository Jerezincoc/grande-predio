// Ponte para o gerador de sprites (tools/sprites). O gerador é a fonte de verdade da arte e
// continua sendo usado pelo moodboard como scripts globais; aqui carregamos o mesmo código
// como texto e o executamos num escopo isolado. A exportação para PNG/spritesheet (P4)
// vai substituir esta ponte por imagens carregadas.
import engineSrc from '../../tools/sprites/engine.js?raw';
import scenesSrc from '../../tools/sprites/scenes.js?raw';

const gen = new Function(`${engineSrc}\n${scenesSrc}\nreturn { light, padaria, apto, obra };`)();

/** Cenas do gerador por `art` (campo `art` de cada sala em balance.json). */
const SCENE = { apto: gen.apto, padaria: gen.padaria };

// Cenas do gerador já vêm com a própria luz; a fase do dia só ajusta o ambiente por cima,
// com a mesma função `light` (mistura em direção a uma cor, com dithering nas bordas).
const TINT = { dia: null, entardecer: ['#7a4a34', 0.22], noite: ['#2a2440', 0.42] };

const cache = new Map();
const FRAMES = 24;

// PLACEHOLDERS (até a P4 desenhar no gerador): lobby e área verde ainda não têm arte própria.
function placeholder(art, ctx) {
  const rect = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  if (art === 'lobby') {
    rect('#6d6354', 0, 0, 64, 40); rect('#cdbfa8', 0, 31, 64, 9); rect('#a8997f', 0, 31, 64, 1);
    rect('#2b2024', 24, 8, 16, 23); rect('#f3e2c4', 26, 10, 12, 21); rect('#ffd36b', 31, 3, 2, 3);
  } else if (art === 'central') {
    rect('#f3e2c4', 0, 0, 64, 40); rect('#cdbfa8', 0, 33, 64, 7);
    rect('#4f7fa0', 8, 8, 24, 14); rect('#9fc9c4', 10, 10, 20, 10); rect('#2b2024', 8, 22, 24, 2);
    rect('#8a5a3c', 4, 24, 56, 9); rect('#b07a52', 4, 24, 56, 2); rect('#ffd36b', 44, 14, 10, 8); rect('#2b2024', 46, 16, 6, 1);
  } else {
    rect('#4b6b55', 0, 0, 64, 40); rect('#8a7a60', 0, 32, 64, 8);
    for (const x of [6, 22, 40, 54]) { rect('#5f8a6a', x, 18, 8, 14); rect('#7aa882', x + 2, 14, 4, 6); rect('#c8664a', x, 32, 8, 4); }
  }
}

// ----- arte exportada (public/sprites, gerada por `npm run sprites`) -----
// Cada folha tem 8 quadros em colunas e 9 linhas (fase × nível). Enquanto não carrega (ou se faltar
// a sala), vale o gerador antigo logo abaixo, então o jogo nunca fica sem sprite.
const PHASE_ROW = { dia: 0, entardecer: 1, noite: 2 };
const sheets = new Map(); // id -> { img, w, h }
const scenery = new Map(); // folhas do cenário: rua, passantes
/** Folha do cenário já carregada ({ img, w, h, cols }) ou undefined. */
export const sceneryOf = (id) => scenery.get(id);

/** Faixa de arte de uma sala conforme o nível do jogo: 1 = básica, 2 a 5 = arrumada, 6 ou mais = refinada. */
export const visualLevel = (level) => (level <= 1 ? 0 : level <= 5 ? 1 : 2);
let atlas = null;
if (typeof Image !== 'undefined' && typeof fetch !== 'undefined') {
  const base = import.meta.env?.BASE_URL ?? './';
  fetch(`${base}sprites/atlas.json`).then((r) => r.json()).then((a) => {
    atlas = a;
    for (const [id, m] of Object.entries(a.salas)) {
      const img = new Image();
      img.onload = () => { sheets.set(id, { img, w: m.w, h: m.h, frames: a.frames, levels: a.niveis, variants: m.variantes ?? 1 }); cache.clear(); };
      img.src = `${base}sprites/${id}.png`;
    }
    for (const id of ['rua', 'passantes']) { // folhas do cenário (calçada e rua)
      const m = a.folhas?.[id]; if (!m) continue;
      const img = new Image();
      img.onload = () => { scenery.set(id, { img, w: m.w, h: m.h, cols: m.cols }); };
      img.src = `${base}sprites/${id}.png`;
    }
  }).catch(() => {});
}
/** Id da folha para uma arte pronta ou para uma obra de `cells` espaços (2 andares: obra_alta). */
function sheetId(type, status, cells, floors) {
  if (status === 'obra') return floors === 2 ? 'obra_alta' : `obra${cells}`;
  return type;
}

/**
 * Sprite da sala: canvas com o tamanho exato da arte (espaços×16 por 40, ou 88 de altura em salas de
 * 2 andares). `status` é 'pronta' ou 'obra'. `level` 0..2 é a faixa visual (ver visualLevel). `variant` escolhe uma das variantes da sala. Cache por quadro.
 */
export function roomSprite(type, status, phase, frame, cells = 0, level = 0, floors = 1, variant = 0) {
  const f = ((frame % FRAMES) + FRAMES) % FRAMES;
  const sid = sheetId(type, status, cells, floors), sh = sheets.get(sid);
  if (sh) {
    const vr = ((variant % sh.variants) + sh.variants) % sh.variants, key = `png|${sid}|${vr}|${phase}|${level}|${f % sh.frames}`;
    let c = cache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = sh.w; c.height = sh.h;
      const row = (vr * 3 + PHASE_ROW[phase]) * sh.levels + Math.min(level, sh.levels - 1);
      c.getContext('2d').drawImage(sh.img, (f % sh.frames) * sh.w, row * sh.h, sh.w, sh.h, 0, 0, sh.w, sh.h);
      cache.set(key, c);
    }
    return c;
  }
  const key = `${type}|${status}|${phase}|${f}`;
  let c = cache.get(key);
  if (!c) {
    const scene = status === 'obra' ? gen.obra : SCENE[type];
    c = document.createElement('canvas');
    c.width = ROOM_W;
    c.height = ROOM_H;
    if (scene) {
      const buf = scene(f);
      const tint = TINT[phase];
      if (tint) gen.light(buf, [], tint[0], tint[1]);
      buf.draw(c.getContext('2d'));
    } else {
      const g = c.getContext('2d');
      placeholder(type, g);
      const tint = TINT[phase];
      if (tint) { g.globalAlpha = tint[1]; g.fillStyle = tint[0]; g.fillRect(0, 0, ROOM_W, ROOM_H); }
    }
    cache.set(key, c);
  }
  return c;
}

export const ROOM_W = 64;
export const ROOM_H = 40;
