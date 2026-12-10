// Defesa contra save adulterado, de outra versão do balanceamento ou gravado pela metade:
// descarta o que o jogo não saberia desenhar (tipo de sala que não existe mais, andar sem lista de salas,
// número inválido) em vez de travar para sempre no primeiro quadro.
const num = (v, min, d) => (Number.isFinite(v) ? Math.max(min, v) : d);

export function sanitize(B, s) {
  s.money = num(s.money, 0, B.startMoney);
  s.time = num(s.time, 0, 0);
  s.builders = Math.floor(num(s.builders, 1, 1));
  s.savedAt = num(s.savedAt, 0, 0);
  s.tutorial.step = Math.floor(num(s.tutorial.step, 0, 0));
  s.tutorial.hold = num(s.tutorial.hold, 0, 0);
  s.tutorial.wait = num(s.tutorial.wait, 0, 0);
  s.gems = Math.floor(num(s.gems, 0, 0));
  s.shop.queue = Math.min(B.gems.shop.queue.length, Math.floor(num(s.shop.queue, 0, 0)));
  s.shop.deposit = Math.min(B.gems.shop.deposit.length, Math.floor(num(s.shop.deposit, 0, 0)));
  s.missions.done = [...new Set((Array.isArray(s.missions.done) ? s.missions.done : []).filter((id) => typeof id === 'string'))];
  s.missions.recent = [];
  const fixLevel = (f) => {
    const rooms = (Array.isArray(f?.rooms) ? f.rooms : []).filter((r) => {
      const def = r && B.rooms[r.type];
      return def && Number.isInteger(r.x) && r.x >= 0 && r.x + def.cells <= B.cellsPerFloor;
    });
    for (const r of rooms) { r.stock = num(r.stock, 0, 0); r.level = Math.floor(num(r.level, 1, 1)); }
    return { ...f, rooms };
  };
  s.floors = s.floors.slice(0, B.maxFloors).map(fixLevel);
  s.basements = (Array.isArray(s.basements) ? s.basements : []).slice(0, B.basement.max).map(fixLevel);
  const kindOk = (j) => j.kind === 'floor' || j.kind === 'room' || j.kind === 'dig' || j.kind === 'elevator' || (j.kind === 'upgrade' && Number.isInteger(j.toLevel));
  s.jobs = s.jobs.filter((j) => j && kindOk(j) && Number.isFinite(j.remaining) && Number.isFinite(j.total) && Number.isInteger(j.floor));
  s.elevators = Math.floor(num(s.elevators, 0, 0));
  return s;
}
