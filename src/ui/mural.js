// Mural do tutorial: papel colado no canto do prédio, uma missão por vez, sem pop-up.
import { STEPS, currentStep } from '../core/tutorial.js';
import { spaceRect } from '../render/building.js';
import { freeRun, roomAt } from '../core/grid.js';

const HINT_TYPE = { t1: 'apto', t4: 'kitinete', t5: 'central', t6: 'banca' };
const $ = (id) => document.getElementById(id);
let shownId = null;

/** Atualiza o texto do mural e o destaque do botão de andar. */
export function updateMural(B, state) {
  const step = currentStep(state);
  const el = $('mural');
  if (!step) { el.hidden = true; $('btn-floor').classList.remove('pulse'); return; }
  el.hidden = false;
  const dica = step.dica?.(B, state);
  const id = step.id + (dica ?? '');
  if (id !== shownId) {
    shownId = id;
    el.innerHTML = `<small>Mural · passo ${state.tutorial.step + 1} de ${STEPS.length}</small><b></b><span></span>`;
    el.querySelector('b').textContent = step.titulo;
    el.querySelector('span').textContent = dica ?? step.texto;
  }
  $('btn-floor').classList.toggle('pulse', step.alvo === 'andar');
}

/** Contorno âmbar pulsando sobre o alvo do passo atual (no canvas). `t` = segundos, 0 = sem pulso. */
export function drawHint(ctx, B, state, view, t) {
  const step = currentStep(state);
  if (!step || step.alvo === 'andar' || step.alvo === 'moradores') return;
  let rect = null;
  if (step.alvo === 'vazio') {
    // a vaga destacada tem de comportar a sala do passo (a Central pede 3 espaços, não 2)
    const w = B.rooms[HINT_TYPE[step.id] ?? 'apto'].cells;
    for (let c = 0; c < B.cellsPerFloor && !rect; c++) {
      const run = freeRun(B, state, 1, c);
      if (run && run.end - run.start >= w) rect = spaceRect(B, state, view, 1, run.start, w);
      if (run) c = run.end; // pula o vão que não serviu
    }
  } else if (step.alvo === 'moeda') {
    const room = state.floors[0].rooms.find((r) => !r.building && r.stock >= 1);
    if (room) rect = spaceRect(B, state, view, 1, room.x, B.rooms[room.type].cells);
  }
  if (!rect) return;
  const a = t === 0 ? 1 : 0.7 + 0.3 * Math.sin(t * 5);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#FFD36B';
  const { x, y, w, h } = rect;
  ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x, y, 2, h); ctx.fillRect(x + w - 2, y, 2, h);
  ctx.restore();
}
