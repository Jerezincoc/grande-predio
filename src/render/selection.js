// Realce da vaga escolhida e fantasma da sala que o jogador está prestes a construir.
import { hourOf, phaseOfHour } from '../core/clock.js';
import { freeRun } from '../core/grid.js';
import { previewBuild } from '../core/preview.js';
import { C } from './palette.js';
import { FLOOR_H, fitSprite, spaceRect } from './building.js';
import { roomSprite } from './sprites.js';

const OK = '#9be09b'; // verde claro: cabe
const frame = (ctx, color, x, y, w, h, t = 2) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, t); ctx.fillRect(x, y + h - t, w, t);
  ctx.fillRect(x, y, t, h); ctx.fillRect(x + w - t, y, t, h);
};

/** Retângulo da sala `cells` × `height` a partir de `cell` no andar `floor` (cresce para cima). */
export function roomRect(B, state, view, floor, cell, cells, height = 1) {
  const r = spaceRect(B, state, view, floor, cell, cells);
  const extra = (height - 1) * FLOOR_H;
  return { x: r.x, y: r.y - extra, w: r.w, h: r.h + extra };
}

/** `t` = segundos de relógio (0 = sem pulso, movimento reduzido). */
export function drawSelection(ctx, B, state, view, sel, t) {
  if (!sel) return;
  const run = freeRun(B, state, sel.floor, sel.cell);
  if (!run) return;
  const pulse = t === 0 ? 1 : 0.75 + 0.25 * Math.sin(t * 6);
  // o vão livre inteiro, em âmbar fraco: mostra onde a obra pode ir
  const free = spaceRect(B, state, view, sel.floor, run.start, run.end - run.start);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = C.ambar;
  ctx.fillRect(free.x, free.y, free.w, free.h);
  ctx.globalAlpha = 0.5;
  frame(ctx, C.ambar, free.x, free.y, free.w, free.h, 1);
  ctx.restore();
  if (!sel.type) {
    const r = spaceRect(B, state, view, sel.floor, sel.cell, 1);
    ctx.save(); ctx.globalAlpha = pulse;
    frame(ctx, C.ambar, r.x, r.y, r.w, r.h);
    ctx.restore();
    return;
  }
  const def = B.rooms[sel.type];
  const p = previewBuild(B, state, sel.floor, sel.cell, sel.type);
  const r = roomRect(B, state, view, sel.floor, p.x, p.width, p.height);
  const phase = phaseOfHour(B, hourOf(B, state.time));
  const art = roomSprite(def.art, 'pronta', phase, 0, def.cells, 0, p.height);
  ctx.save();
  ctx.globalAlpha = p.ok ? 0.8 : 0.55;
  if (art.height === r.h) ctx.drawImage(art, r.x, r.y);
  else fitSprite(ctx, art, r.x, r.y + r.h - 40, r.w); // sem arte alta: o sprite da base
  if (!p.ok) { ctx.globalAlpha = 0.35; ctx.fillStyle = C.terracota; ctx.fillRect(r.x, r.y, r.w, r.h); }
  ctx.globalAlpha = pulse;
  frame(ctx, p.ok ? OK : C.terracota, r.x - 1, r.y - 1, r.w + 2, r.h + 2);
  ctx.restore();
}
