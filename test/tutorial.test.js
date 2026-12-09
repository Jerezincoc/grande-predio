import { describe, expect, it } from 'vitest';
import { buildFloor, buildRoom, collectRoom } from '../src/core/actions.js';
import { advance } from '../src/core/sim.js';
import { STEPS, WAIT_GRANT, advanceTutorial, allowedTypes, currentStep, floorButtonVisible, skipTutorial, tutorialActive } from '../src/core/tutorial.js';
import { B, newState } from './helpers.js';

/** Avança o jogo e o tutorial juntos, em passos de 0,25 s. */
function run(s, seconds) {
  const ev = [];
  for (let t = 0; t < seconds; t += 0.25) { advance(B, s, 0.25, {}, 0.25); const r = advanceTutorial(B, s, 0.25); if (r) ev.push(r); }
  return ev;
}

describe('tutorial', () => {
  it('começa no t1: só apartamento no menu e sem botão de andar', () => {
    const s = newState();
    expect(currentStep(s).id).toBe('t1');
    expect(allowedTypes(s)).toEqual(['apto']);
    expect(floorButtonVisible(s)).toBe(false);
  });

  it('passa por t1 a t8 jogando de verdade, com a garantia de custo', () => {
    const s = newState();
    const seen = [];
    const done = (ev) => ev.filter((e) => e.done).forEach((e) => seen.push(e.done));
    expect(buildRoom(B, s, 1, 0, 'apto').ok).toBe(true);
    done(run(s, 1)); expect(seen).toEqual(['t1']);
    run(s, 40); // a obra termina e a moeda aparece (o 1º aluguel já venceu ao entrar no t2)
    const room = s.floors[0].rooms[0];
    expect(room.stock).toBeGreaterThanOrEqual(8);
    expect(collectRoom(s, 1, room.id).ok).toBe(true);
    done(run(s, 0.5));
    done(run(s, 6)); // t3: precisa de moradores e de alguns segundos olhando
    expect(seen).toEqual(['t1', 't2', 't3']);
    // t4: mais duas obras
    buildRoom(B, s, 1, 2, 'apto'); buildRoom(B, s, 1, 4, 'kitinete');
    done(run(s, 1));
    expect(seen).toContain('t4');
    // t5: a Central exige moradores e custa 300, mais do que o jogador tem: a garantia completa
    const ev = run(s, 90);
    done(ev);
    expect(currentStep(s).id).toBe('t5');
    s.money = 0;
    let grants = ev.filter((e) => e.grant).length;
    const e2 = run(s, WAIT_GRANT + 2); grants += e2.filter((e) => e.grant).length;
    expect(e2.some((e) => e.grant)).toBe(true);
    expect(buildRoom(B, s, 1, 6, 'central').ok).toBe(true);
    done(run(s, 1));
    expect(seen).toContain('t5');
  });

  it('a garantia só completa a diferença e só depois de esperar', () => {
    const s = newState({ money: 5 });
    s.tutorial.step = 6; // t7
    expect(floorButtonVisible(s)).toBe(true);
    const cost = 70;
    expect(advanceTutorial(B, s, 5)).toBeNull();
    expect(s.money).toBe(5);
    const r = advanceTutorial(B, s, 6);
    expect(r.grant).toBe(cost - 5);
    expect(s.money).toBe(cost);
    expect(buildFloor(B, s).ok).toBe(true);
  });

  it('pular libera o menu inteiro e o botão de andar', () => {
    const s = newState();
    skipTutorial(s);
    expect(tutorialActive(s)).toBe(false);
    expect(allowedTypes(s)).toBeNull();
    expect(floorButtonVisible(s)).toBe(true);
    expect(advanceTutorial(B, s, 1)).toBeNull();
  });

  it('tem 8 passos', () => { expect(STEPS.map((x) => x.id)).toEqual(['t1','t2','t3','t4','t5','t6','t7','t8']); });
});
