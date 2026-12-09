import { describe, expect, it } from 'vitest';
import { floorCost, incomePerSecond, roomCost, roomIncome, roomTime } from '../src/core/econ.js';
import { fmtMoney } from '../src/core/format.js';
import { B, newState } from './helpers.js';

describe('economia', () => {
  it('esqueleto fica mais caro a cada andar', () => {
    expect(floorCost(B, 2)).toBe(70);
    expect(floorCost(B, 3)).toBe(Math.round(70 * 1.44));
  });
  it('custo da sala sobe com a repetição e com a altura', () => {
    const s = newState();
    const c1 = roomCost(B, s, 1, 'apto');
    s.floors[0].rooms.push({ id: 1, type: 'apto', x: 0, building: false });
    expect(roomCost(B, s, 1, 'apto')).toBeGreaterThan(c1);
    expect(roomCost(B, s, 5, 'apto')).toBeGreaterThan(roomCost(B, s, 1, 'apto'));
    expect(roomTime(B, s, 1, 'apto')).toBeGreaterThan(B.rooms.apto.baseTime);
  });
  it('loja rende menos à noite; apartamento não muda', () => {
    expect(roomIncome(B, 'loja', 1, 'noite')).toBeLessThan(roomIncome(B, 'loja', 1, 'dia'));
    expect(roomIncome(B, 'apto', 1, 'noite')).toBe(roomIncome(B, 'apto', 1, 'dia'));
  });
  it('só salas prontas rendem', () => {
    const s = newState();
    s.floors[0].rooms.push({ id: 1, type: 'apto', x: 0, building: true });
    expect(incomePerSecond(B, s, 'dia')).toBe(0);
    s.floors[0].rooms[0].building = false;
    expect(incomePerSecond(B, s, 'dia')).toBeCloseTo(B.rooms.apto.income);
  });
  it('formata dinheiro', () => {
    expect(fmtMoney(950)).toBe('950');
    expect(fmtMoney(1234)).toBe('1,2 mil');
    expect(fmtMoney(3_400_000)).toBe('3,4 mi');
  });
});
