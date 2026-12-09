// Ponte para o gerador de sprites (tools/sprites). O gerador é a fonte de verdade da arte e
// continua sendo usado pelo moodboard como scripts globais; aqui carregamos o mesmo código
// como texto e o executamos num escopo isolado. A exportação para PNG/spritesheet (P4)
// vai substituir esta ponte por imagens carregadas.
import engineSrc from '../../tools/sprites/engine.js?raw';
import scenesSrc from '../../tools/sprites/scenes.js?raw';

const gen = new Function(`${engineSrc}\n${scenesSrc}\nreturn { light, padaria, apto, obra };`)();

/** Qual cena do gerador desenha cada tipo de sala. */
const SCENE = { apto: gen.apto, loja: gen.padaria };

// Cenas do gerador já vêm com a própria luz; a fase do dia só ajusta o ambiente por cima,
// com a mesma função `light` (mistura em direção a uma cor, com dithering nas bordas).
const TINT = { dia: null, entardecer: ['#7a4a34', 0.22], noite: ['#2a2440', 0.42] };

const cache = new Map();
const FRAMES = 24;

/** Canvas 64×40 da sala. `status` é 'pronta' ou 'obra'. Cache por (tipo, estado, fase, quadro). */
export function roomSprite(type, status, phase, frame) {
  const f = ((frame % FRAMES) + FRAMES) % FRAMES;
  const key = `${type}|${status}|${phase}|${f}`;
  let c = cache.get(key);
  if (!c) {
    const scene = status === 'obra' ? gen.obra : SCENE[type];
    const buf = scene(f);
    const tint = TINT[phase];
    if (tint) gen.light(buf, [], tint[0], tint[1]);
    c = document.createElement('canvas');
    c.width = buf.w;
    c.height = buf.h;
    buf.draw(c.getContext('2d'));
    cache.set(key, c);
  }
  return c;
}

export const ROOM_W = 64;
export const ROOM_H = 40;
