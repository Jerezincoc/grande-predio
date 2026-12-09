import { describe, expect, it } from 'vitest';
import { dayOf, formatClock, hourOf, phaseOf } from '../src/core/clock.js';
import { B } from './helpers.js';

describe('relógio', () => {
  it('começa de manhã, no dia 1', () => {
    expect(hourOf(B, 0)).toBe(B.clock.startHour);
    expect(dayOf(B, 0)).toBe(1);
    expect(phaseOf(B, 0)).toBe('dia');
  });
  it('passa por entardecer e noite e vira o dia', () => {
    const at = (h) => ((h - B.clock.startHour + 24) % 24) * (B.clock.cycleSeconds / 24);
    expect(phaseOf(B, at(17.5))).toBe('entardecer');
    expect(phaseOf(B, at(22))).toBe('noite');
    expect(phaseOf(B, at(3))).toBe('noite');
    expect(dayOf(B, B.clock.cycleSeconds)).toBe(2);
  });
  it('formata a hora', () => expect(formatClock(8.5)).toBe('08:30'));
});
