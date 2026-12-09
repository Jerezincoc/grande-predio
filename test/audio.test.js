import { describe, expect, it } from 'vitest';
import { PHASES, buildBar, stepSeconds } from '../src/audio/score.js';
import { diffState, snapshot } from '../src/events.js';
import { B, newState } from './helpers.js';

describe('partitura', () => {
  it('é determinística: o mesmo compasso sai igual', () => {
    for (const p of Object.keys(PHASES)) expect(buildBar(p, 5)).toEqual(buildBar(p, 5));
  });
  it('a melodia repete a cada 8 compassos e os acordes a cada 4', () => {
    for (const p of Object.keys(PHASES)) {
      expect(buildBar(p, 3)).toEqual(buildBar(p, 11));
      expect(buildBar(p, 0).filter((e) => e.inst === 'bass')[0].midi).toBe(buildBar(p, 4).filter((e) => e.inst === 'bass')[0].midi);
    }
  });
  it('só usa notas da pentatônica na melodia e fica dentro de 16 passos', () => {
    for (const [p, P] of Object.entries(PHASES)) for (let b = 0; b < 8; b++) for (const e of buildBar(p, b)) {
      expect(e.step).toBeGreaterThanOrEqual(0);
      expect(e.step).toBeLessThan(16);
      if (e.inst === 'lead') expect(P.scale).toContain(e.midi);
    }
  });
  it('a noite é mais lenta e sem bateria', () => {
    expect(PHASES.noite.bpm).toBeLessThan(PHASES.dia.bpm);
    expect(buildBar('noite', 0).some((e) => e.inst === 'kick')).toBe(false);
    expect(stepSeconds('noite')).toBeGreaterThan(stepSeconds('dia'));
  });
});

describe('eventos de estado', () => {
  const run = (mutate) => {
    const s = newState(); s.floors = [{ rooms: [{ id: 1, type: 'apto', x: 0, building: true }] }];
    const got = []; const bus = (n, d) => got.push([n, d]);
    const a = snapshot(s, 'dia'); mutate(s); diffState(a, s, s._phase ?? 'dia', bus);
    return got.map((g) => g[0]);
  };
  it('avisa quando a sala fica pronta', () => expect(run((s) => { s.floors[0].rooms[0].building = false; })).toEqual(['roomDone']));
  it('avisa andar pronto e início de obra', () => {
    expect(run((s) => s.floors.push({ rooms: [] }))).toEqual(['floorDone']);
    expect(run((s) => s.jobs.push({ id: 9 }))).toEqual(['buildStart']);
  });
  it('avisa troca de fase e ignora troca de estado (reiniciar)', () => {
    const s = newState(); const got = [];
    diffState(snapshot(s, 'dia'), s, 'noite', (n) => got.push(n));
    expect(got).toEqual(['phase']);
    got.length = 0;
    diffState(snapshot(s, 'dia'), newState(), 'noite', (n) => got.push(n));
    expect(got).toEqual([]);
  });
});
