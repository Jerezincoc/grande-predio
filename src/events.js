// Barramento mínimo de eventos de jogo. O núcleo (core) não conhece áudio nem efeitos: aqui
// comparamos o estado quadro a quadro e avisamos quem se interessa (som, partículas, tremida).
const subs = new Map();
export const on = (name, fn) => (subs.set(name, [...(subs.get(name) ?? []), fn]), () => subs.set(name, subs.get(name).filter((f) => f !== fn)));
export const emit = (name, data = {}) => (subs.get(name) ?? []).forEach((f) => f(data));

const roomIds = (s) => new Map(s.floors.flatMap((f, i) => f.rooms.map((r) => [r.id, { floor: i + 1, type: r.type, building: !!r.building, level: r.level ?? 1 }])));

/** Foto do estado que importa para os eventos. */
export const snapshot = (s, phase) => ({
  state: s, phase, floors: s.floors.length, jobs: s.jobs.length, rooms: roomIds(s), money: s.money, time: s.time,
});

/**
 * Compara a foto anterior com o estado de agora e emite os eventos:
 * phase, floorDone, roomDone, buildStart. Devolve a nova foto.
 * Trocar de estado (reiniciar o jogo) só tira nova foto, sem eventos.
 */
export function diffState(prev, s, phase, bus = emit) {
  const cur = snapshot(s, phase);
  if (!prev || prev.state !== s) return cur;
  if (cur.phase !== prev.phase) bus('phase', { phase: cur.phase });
  if (cur.floors > prev.floors) bus('floorDone', { floor: cur.floors });
  if (cur.jobs > prev.jobs) bus('buildStart', {});
  for (const [id, r] of cur.rooms) {
    const before = prev.rooms.get(id);
    if (before?.building && !r.building) bus('roomDone', { id, floor: r.floor, type: r.type });
    else if (before && !r.building && r.level > before.level) bus('levelUp', { id, floor: r.floor, type: r.type, level: r.level });
  }
  return cur;
}
