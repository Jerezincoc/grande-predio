import { formatClock, dayOf, hourOf } from '../core/clock.js';
import { incomePerSecond, floorCost } from '../core/econ.js';
import { canBuildFloor } from '../core/actions.js';
import { fmtMoney } from '../core/format.js';
import { residentCount, xpNeeded } from '../core/residents.js';
import { floorButtonVisible } from '../core/tutorial.js';

const $ = (id) => document.getElementById(id);

export function updateHud(B, state) {
  $('money').textContent = '$ ' + fmtMoney(state.money);
  $('income').textContent = `+${incomePerSecond(B, state).toFixed(1).replace('.', ',')}/s`;
  $('clock').textContent = formatClock(hourOf(B, state.time));
  $('day').textContent = `Dia ${dayOf(B, state.time)}`;
  const lvl = state.resident.level;
  $('residents').textContent = `${residentCount(B, state)} · nível ${lvl}`;
  $('res-bar').style.width = lvl >= B.residents.maxLevel ? '100%' : `${Math.min(100, (state.resident.xp / xpNeeded(B, lvl)) * 100)}%`;
  const busy = Math.min(state.jobs.length, state.builders);
  $('gems').textContent = String(state.gems ?? 0);
  $('builders').textContent = `${busy}/${state.builders}`;

  const n = state.floors.length + 1;
  const btn = $('btn-floor');
  btn.hidden = !floorButtonVisible(state);
  const pending = state.jobs.some((j) => j.kind === 'floor');
  if (n > B.maxFloors) btn.innerHTML = 'Prédio completo';
  else if (pending) btn.innerHTML = `Andar ${n - 0} em obra…`;
  else btn.innerHTML = `Construir andar ${n} <strong>$ ${fmtMoney(floorCost(B, n))}</strong>`;
  btn.setAttribute('aria-disabled', String(!canBuildFloor(B, state).ok));
}

let toastTimer = 0;
export function toast(text, ms = 4000) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), ms);
}

/** Texto que sobe e some sobre o prédio (px CSS relativos ao palco). */
export function floatText(text, x, y) {
  const el = document.createElement('div');
  el.className = 'float';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.getElementById('stage').append(el);
  el.addEventListener('animationend', () => el.remove());
}
