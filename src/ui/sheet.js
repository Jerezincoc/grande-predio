// Painel inferior: escolher o que construir numa vaga, ou ver a sala existente.
import { buildRoom } from '../core/actions.js';
import { phaseOf } from '../core/clock.js';
import { roomCost, roomIncome, roomTime } from '../core/econ.js';
import { fmtDuration, fmtMoney } from '../core/format.js';

const el = () => document.getElementById('sheet');
let current = null;
let ctx = null; // { B, state }

export function closeSheet() {
  current = null;
  el().hidden = true;
}

export function openSheet(B, state, floor, slotIndex) {
  ctx = { B, state };
  current = { floor, slotIndex };
  render();
}

function describe(B, state, floor, slotIndex, slot) {
  const r = B.rooms[slot.type];
  const job = state.jobs.find((j) => j.kind === 'room' && j.floor === floor && j.slot === slotIndex);
  const body = slot.building
    ? `Em obra: ${fmtDuration(job ? job.remaining : 0)} restantes${state.jobs.indexOf(job) >= state.builders ? ' (esperando pedreiro)' : ''}.`
    : `Renda agora: $ ${roomIncome(B, slot.type, floor, phaseOf(B, state.time)).toFixed(2).replace('.', ',')}/s.`;
  return `<strong>${r.label}</strong><br>${body}`;
}

let shownKind = null;

function render() {
  const { B, state } = ctx;
  const { floor, slotIndex } = current;
  const slot = state.floors[floor - 1]?.slots[slotIndex];
  shownKind = !slot ? 'vazia' : slot.building ? 'obra' : 'pronta';
  const root = el();
  root.hidden = false;
  const head = `<h2>Andar ${floor} · sala ${slotIndex + 1}</h2>`;
  if (!slot) {
    root.innerHTML = head + '<p>Vaga livre. O que vai funcionar aqui?</p><div class="opts"></div>';
    const opts = root.querySelector('.opts');
    for (const [type, r] of Object.entries(B.rooms)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.cost = roomCost(B, state, floor, type);
      b.innerHTML = `<span>${r.label} <small>· ${fmtDuration(roomTime(B, state, floor, type))}</small></span><b>$ ${fmtMoney(b.dataset.cost)}</b>`;
      b.addEventListener('click', () => {
        if (buildRoom(B, state, floor, slotIndex, type).ok) closeSheet();
      });
      opts.append(b);
    }
  } else {
    root.innerHTML = `${head}<p>${describe(B, state, floor, slotIndex, slot)}</p>`;
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = 'Fechar';
  close.addEventListener('click', closeSheet);
  root.append(close);
}

/** Chamado a cada quadro: atualiza só o que muda, sem recriar botões (um clique não se perde). */
export function refreshSheet() {
  if (!current) return;
  const { B, state } = ctx;
  const { floor, slotIndex } = current;
  const slot = state.floors[floor - 1]?.slots[slotIndex];
  const kind = !slot ? 'vazia' : slot.building ? 'obra' : 'pronta';
  if (kind !== shownKind) return render();
  if (kind === 'vazia') {
    for (const b of el().querySelectorAll('.opt')) b.disabled = state.money < Number(b.dataset.cost);
  } else {
    const p = el().querySelector('p');
    const text = describe(B, state, floor, slotIndex, slot);
    if (p.innerHTML !== text) p.innerHTML = text;
  }
}
