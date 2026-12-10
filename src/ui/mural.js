// Mural do tutorial: papel colado no canto do prédio, uma missão por vez, sem pop-up.
import { repackTutorial } from '../core/actions.js';
import { STEPS, currentStep, tutorialBlocked, tutorialReserve } from '../core/tutorial.js';
import { tutorialRepack } from '../core/tutorial-placement.js';
import { spaceRect } from '../render/building.js';
import { placeX } from '../core/grid.js';

const HINT_TYPE = { t1: 'apto', t4: 'kitinete', t5: 'central', t6: 'banca' };
const $ = (id) => document.getElementById(id);
let shownId = null;
let preview = null;
let shownState = null;

function showRecovery(B, state, onRepack) {
  const el = $('mural');
  el.innerHTML = '<small>Mural</small><b>Abra espaço no térreo</b>' +
    '<span>Reorganize as salas de graça para continuar o tutorial.</span>' +
    '<div class="mural-actions"><button type="button">Ver encaixe</button></div>';
  const actions = el.querySelector('.mural-actions');
  const show = actions.querySelector('button');
  const summary = el.querySelector('span');
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.textContent = 'Confirmar encaixe';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Cancelar';
  show.addEventListener('click', () => {
    preview = tutorialRepack(B, state);
    if (!preview) {
      summary.textContent = 'As salas existentes não deixam espaço para todas as obras do tutorial. Você pode pular o tutorial nas configurações.';
      return;
    }
    const range = (start, width) => width === 1 ? `${start + 1}` : `${start + 1} a ${start + width}`;
    summary.textContent = preview.map(({ type, from, to }) => {
      const { label, cells } = B.rooms[type];
      return `${label} das vagas ${range(from, cells)} para ${range(to, cells)}.`;
    }).join(' ');
    actions.replaceChildren(confirm, cancel);
    confirm.focus();
  });
  cancel.addEventListener('click', () => {
    preview = null;
    summary.textContent = 'Reorganize as salas de graça para continuar o tutorial.';
    actions.replaceChildren(show);
    show.focus();
  });
  confirm.addEventListener('click', () => {
    const result = repackTutorial(B, state, preview);
    if (!result.ok) {
      cancel.click();
      summary.textContent = result.reason;
      return;
    }
    preview = null;
    onRepack();
    $('view').focus();
  });
}

/** Atualiza o texto do mural e o destaque do botão de andar. */
export function updateMural(B, state, onRepack) {
  const step = currentStep(state);
  const el = $('mural');
  if (shownState !== state) { shownState = state; shownId = null; preview = null; }
  const blocked = tutorialBlocked(B, state);
  if (!step) { el.hidden = true; shownId = null; preview = null; $('btn-floor').classList.remove('pulse'); return; }
  el.hidden = false;
  if (blocked) {
    if (shownId !== 'encaixe') showRecovery(B, state, onRepack);
    shownId = 'encaixe';
    $('btn-floor').classList.remove('pulse');
    return;
  }
  preview = null;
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
export function drawHint(ctx, B, state, view, t, hasSelection) {
  if (shownId === 'encaixe') {
    if (!preview || shownState !== state) return;
    ctx.strokeStyle = '#FFD36B';
    for (const { type, to } of preview) {
      const { x, y, w, h } = spaceRect(B, state, view, 1, to, B.rooms[type].cells);
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
    return;
  }
  const step = currentStep(state);
  if (hasSelection || !step || step.alvo === 'andar' || step.alvo === 'moradores') return;
  let rect = null;
  if (step.alvo === 'vazio') {
    const type = HINT_TYPE[step.id] ?? 'apto';
    const w = B.rooms[type].cells;
    for (let c = 0; c < B.cellsPerFloor && !rect; c++) {
      const x = placeX(B, state, 1, c, w);
      if (x >= 0 && !tutorialReserve(B, state, 1, x, type)) rect = spaceRect(B, state, view, 1, x, w);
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
