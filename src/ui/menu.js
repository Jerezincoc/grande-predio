// Menu (salvar, acessibilidade, apagar progresso) e tela "Bem-vindo de volta".
import { fmtDuration, fmtMoney } from '../core/format.js';
import { motionReduced, savePrefs } from '../core/prefs.js';
import { skipTutorial, tutorialActive } from '../core/tutorial.js';

const $ = (id) => document.getElementById(id);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export function applyPrefs(prefs) {
  const sys = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.dataset.movimento = motionReduced(prefs, sys) ? 'reduzido' : 'normal';
  document.documentElement.dataset.texto = prefs.bigText ? 'grande' : 'normal';
}

export const isMotionReduced = () => document.documentElement.dataset.movimento === 'reduzido';

/** Abre um <dialog> modal e devolve o foco a quem chamou ao fechar. */
function openDialog(dlg) {
  const from = document.activeElement;
  dlg.addEventListener('close', () => from?.focus?.(), { once: true });
  if (!dlg.open) dlg.showModal();
}

/**
 * hooks: { prefs, storage, saveNow(): boolean, wipe(): void, lastSavedAt(): number }
 */
export function bindMenu({ prefs, storage, saveNow, wipe, lastSavedAt, toast, getState }) {
  const dlg = $('dlg-config');
  const wipeAsk = $('cfg-wipe-ask');
  const stamp = () => {
    const t = lastSavedAt();
    $('cfg-saved').textContent = t ? `Último salvamento: ${new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. O jogo também salva sozinho.` : 'Ainda não salvou nada neste aparelho. O jogo salva sozinho.';
  };
  $('btn-menu').addEventListener('click', () => {
    $('cfg-reduce').checked = document.documentElement.dataset.movimento === 'reduzido';
    $('cfg-big').checked = prefs.bigText;
    wipeAsk.hidden = true;
    $('cfg-wipe').hidden = false;
    $('cfg-skip').hidden = !tutorialActive(getState());
    stamp();
    openDialog(dlg);
  });
  $('cfg-skip').addEventListener('click', () => { skipTutorial(getState()); $('cfg-skip').hidden = true; toast('Tutorial pulado. As missões seguem normais.'); });
  $('cfg-close').addEventListener('click', () => dlg.close());
  $('cfg-save').addEventListener('click', () => {
    if (saveNow()) toast('Progresso salvo.');
    else toast('Não consegui salvar: o navegador bloqueou o armazenamento. Libere espaço ou saia da aba anônima.', 7000);
    stamp();
  });
  $('cfg-reduce').addEventListener('change', (e) => { prefs.reduceMotion = e.target.checked; savePrefs(storage, prefs); applyPrefs(prefs); });
  $('cfg-big').addEventListener('change', (e) => { prefs.bigText = e.target.checked; savePrefs(storage, prefs); applyPrefs(prefs); });
  $('cfg-wipe').addEventListener('click', () => { $('cfg-wipe').hidden = true; wipeAsk.hidden = false; $('cfg-wipe-no').focus(); });
  $('cfg-wipe-no').addEventListener('click', () => { wipeAsk.hidden = true; $('cfg-wipe').hidden = false; $('cfg-wipe').focus(); });
  $('cfg-wipe-yes').addEventListener('click', () => { dlg.close(); wipe(); toast('Recomeçando do zero.'); });
}

/** Tela de retorno: só aparece depois de uma ausência de verdade (1 min ou mais). */
export function showAway(away) {
  const parts = [];
  if (away.newFloors > 0) parts.push(`${plural(away.newFloors, 'andar novo', 'andares novos')}`);
  if (away.newRooms > 0) parts.push(`${plural(away.newRooms, 'sala ficou pronta', 'salas ficaram prontas')}`);
  if (away.levelUps > 0) parts.push(`moradores subiram ${plural(away.levelUps, 'nível', 'níveis')}`);
  $('back-body').innerHTML =
    `<p class="dim">Você ficou fora por ${fmtDuration(away.seconds)}${away.capped ? ' (o prédio só rende por até 8 horas fora)' : ''}.</p>` +
    (away.earned >= 1 ? `<p>Entrou no caixa <span class="big">$ ${fmtMoney(away.earned)}</span> (a Central cobrou sozinha, a metade do ritmo normal).</p>` : '') +
    (away.stored >= 1 ? `<p>As salas juntaram <span class="big">$ ${fmtMoney(away.stored)}</span> para você coletar. Toque nas salas com moeda.</p>` : '') +
    (away.stored < 1 && away.available >= 1 ? `<p>Há <span class="big">$ ${fmtMoney(away.available)}</span> esperando nas salas (o estoque já estava cheio). Toque nas salas com moeda.</p>` : '') +
    (away.earned < 1 && away.stored < 1 && away.available < 1 ? '<p>O prédio ainda não rende nada. Construa uma moradia para começar.</p>' : '') +
    (parts.length ? `<ul>${parts.map((p) => `<li>${p}</li>`).join('')}</ul>` : '');
  const dlg = $('dlg-back');
  $('back-ok').onclick = () => dlg.close();
  openDialog(dlg);
}
