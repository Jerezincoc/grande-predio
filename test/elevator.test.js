import { describe, expect, it } from 'vitest';
import { advanceJobs } from '../src/core/builders.js';
import { buildElevator, canBuildElevator, elevatorCapacity, elevatorCost, elevatorLoad } from '../src/core/elevator.js';
import { sanitize } from '../src/core/sanitize.js';
import { B, BFree, addRoom, newState } from './helpers.js';

const twoFloors = (money = 1000) => { const s = newState({ money }); s.floors.push({ rooms: [] }); return s; };

describe('elevador', () => {
  it('só com dois andares prontos', () => {
    expect(canBuildElevator(B, newState({ money: 1000 })).ok).toBe(false);
    expect(canBuildElevator(B, twoFloors()).ok).toBe(true);
  });
  it('paga 267 uma vez; 14 de capacidade em obra, 26 ao concluir; nenhuma vaga é usada', () => {
    const s = twoFloors(1000);
    expect(elevatorCost(B, s)).toBe(267);
    const r = buildElevator(B, s);
    expect(r.ok).toBe(true);
    expect(s.money).toBe(733);
    expect(buildElevator(B, s).ok).toBe(false); // duplo clique: nada em dobro
    expect(s.money).toBe(733);
    expect(elevatorCapacity(B, s)).toBe(14);
    advanceJobs(B, s, 27.1);
    expect(s.elevators).toBe(1);
    expect(elevatorCapacity(B, s)).toBe(26);
    expect(s.floors.every((f) => f.rooms.length === 0)).toBe(true);
    expect(elevatorCost(B, s)).toBe(Math.round(267 * 1.3));
  });
  it('mostra o gargalo quando a demanda passa da capacidade', () => {
    const s = twoFloors();
    s.floors.push({ rooms: [] }, { rooms: [] }, { rooms: [] });
    for (let f = 2; f <= 5; f++) { addRoom(s, f, 'apto', 0); addRoom(s, f, 'apto', 2); addRoom(s, f, 'familiar', 4); addRoom(s, f, 'apto', 9); }
    const l = elevatorLoad(BFree, s, 'dia');
    expect(l.demand).toBeGreaterThan(l.capacity);
    expect(l.load).toBeGreaterThan(1);
    expect(l.perFloor[0]).toBe(0);
  });
  it('a obra sobrevive ao save (sanitize mantém o job)', () => {
    const s = twoFloors(1000);
    buildElevator(B, s);
    sanitize(B, JSON.parse(JSON.stringify(s)));
    expect(sanitize(B, JSON.parse(JSON.stringify(s))).jobs).toHaveLength(1);
  });
});
