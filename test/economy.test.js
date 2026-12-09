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

describe('balance v0.4 e arte da P4', async () => {
  const { readFileSync } = await import('node:fs');
  const atlas = JSON.parse(readFileSync(new URL('../public/sprites/atlas.json', import.meta.url), 'utf8')).salas;
  it('toda sala tem arte no atlas, com os mesmos espaços e andares', () => {
    for (const [id, r] of Object.entries(B.rooms)) {
      expect(atlas[r.art], `${id} -> ${r.art}`).toBeDefined();
      expect(atlas[r.art].espacos, id).toBe(r.cells);
      expect(atlas[r.art].andares, id).toBe(r.height ?? 1);
    }
  });
  it('nenhuma sala passa de um andar inteiro (12 espaços)', () => {
    for (const r of Object.values(B.rooms)) expect(r.cells).toBeLessThanOrEqual(B.cellsPerFloor);
  });
});
