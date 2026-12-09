import { describe, expect, it } from 'vitest';
import { applyOffline } from '../src/core/offline.js';
import { diffAway, snapshot } from '../src/core/away.js';
import { DEFAULT_PREFS, PREFS_KEY, loadPrefs, motionReduced, savePrefs } from '../src/core/prefs.js';
import { B, BFree, addRoom, memStorage, newState } from './helpers.js';

describe('preferências', () => {
  it('sem nada salvo, segue o sistema', () => {
    const p = loadPrefs(memStorage());
    expect(p).toEqual(DEFAULT_PREFS);
    expect(motionReduced(p, true)).toBe(true);
    expect(motionReduced({ ...p, reduceMotion: false }, true)).toBe(false);
  });
  it('lê o que foi gravado e ignora lixo', () => {
    const s = memStorage();
    savePrefs(s, { reduceMotion: true, bigText: true });
    expect(loadPrefs(s)).toEqual({ reduceMotion: true, bigText: true });
    s.setItem(PREFS_KEY, '{quebrado');
    expect(loadPrefs(s)).toEqual(DEFAULT_PREFS);
    s.setItem(PREFS_KEY, JSON.stringify({ reduceMotion: 'sim', bigText: 1 }));
    expect(loadPrefs(s)).toEqual(DEFAULT_PREFS);
  });
  it('armazenamento cheio não derruba', () => {
    expect(savePrefs({ setItem() { throw new Error('cheio'); } }, DEFAULT_PREFS)).toBe(false);
  });
});

describe('volta do offline', () => {
  it('resume obras prontas e renda', () => {
    const st = newState({ money: 500 });
    addRoom(st, 1, 'apto', 0);
    st.floors[0].rooms.push({ id: 99, type: 'apto', x: 2, building: true, stock: 0, level: 1 });
    st.jobs.push({ id: 1, kind: 'room', floor: 1, roomId: 99, remaining: 6, total: 6 });
    const before = snapshot(st);
    const r = applyOffline(BFree, st, 600);
    const away = diffAway(before, snapshot(st), r);
    expect(away.newRooms).toBe(1);
    expect(away.stored).toBeGreaterThan(0); // sem Central, a renda fica guardada na sala
    expect(away.seconds).toBe(600);
    expect(away.capped).toBe(false);
  });
  it('avisa quando passou do teto de horas', () => {
    const r = applyOffline(B, newState(), (B.offline.capHours + 5) * 3600);
    expect(r.capped).toBe(true);
    expect(r.seconds).toBe(B.offline.capHours * 3600);
  });
});
