// Liga os eventos do jogo aos sons. Fica fora do núcleo de áudio para ele continuar reaproveitável.
import { on } from '../events.js';
import { changePhase, duck, play, roomSound } from './index.js';

let combo = 0, comboT = 0;

export function wireAudio() {
  on('phase', ({ phase }) => changePhase(phase));
  on('buildStart', () => play('obra.comecoObra'));
  on('roomDone', () => { duck(); play('obra.obraPronta'); });
  on('floorDone', () => { duck(0.35, 0.9); play('obra.andarPronto'); });
  on('tapRoom', ({ type, building }) => play(building ? 'obra.serra' : roomSound(type)));
  on('uiOpen', () => play('ui.open'));
  on('uiClose', () => play('ui.close'));
  on('collect', ({ amount }) => play(amount > 50 ? 'money.moedaGrande' : 'money.moeda'));
  on('levelUp', () => { duck(0.5, 0.5); play('obra.obraPronta'); });
  on('workTick', () => play('obra.martelo'));
  // ganho: moedinha de dia (cada uma sobe um degrau da escala), luzinha acesa de noite
  on('coins', ({ phase }) => {
    const now = performance.now();
    combo = now - comboT < 2500 ? combo + 1 : 0;
    comboT = now;
    if (phase === 'noite') play('turno.janela');
    else play('money.moeda', { pitch: combo });
  });
}
