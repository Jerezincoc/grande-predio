import { describe, expect, it } from 'vitest';
import { phaseBlend, roomShift, darkness } from '../src/render/luz.js';
import { visualLevel } from '../src/render/sprites.js';
import balance from '../src/data/balance.json';

const B = balance;
describe('luz', () => {
  it('fase pura longe das viradas e mistura perto delas', () => {
    expect(phaseBlend(B, 11, 0.4)).toEqual({ a: 'dia', b: 'dia', t: 0 });
    const m = phaseBlend(B, 17, 0.4);
    expect(m.a).toBe('dia'); expect(m.b).toBe('entardecer'); expect(m.t).toBeCloseTo(0.5, 2);
    expect(phaseBlend(B, 6, 0.4).a).toBe('noite');
  });
  it('cada sala vira em horário próprio e estável', () => {
    expect(roomShift(5)).toBe(roomShift(5));
    const s = new Set([1, 2, 3, 4, 5, 6].map(roomShift)); expect(s.size).toBeGreaterThan(3);
    for (const id of [1, 99, 1234]) expect(Math.abs(roomShift(id))).toBeLessThanOrEqual(0.45);
  });
  it('escuridão cresce do dia para a noite', () => {
    expect(darkness(B, 12)).toBe(0); expect(darkness(B, 22)).toBe(1);
    expect(darkness(B, 18)).toBeGreaterThan(0.2); expect(darkness(B, 18)).toBeLessThan(0.8);
  });
  it('nível visual: recém-construída é a faixa básica', () => {
    expect([1, 2, 5, 6, 10].map(visualLevel)).toEqual([0, 1, 1, 2, 2]);
  });
});
