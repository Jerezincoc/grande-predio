// Moradores: vêm das moradias, acumulam experiência enquanto moram no prédio, e tanto a
// quantidade quanto o nível deles desbloqueiam salas e dão um bônus de renda.

/** Total de moradores nas moradias prontas. */
export function residentCount(B, state) {
  let n = 0;
  for (const f of state.floors) for (const r of f.rooms) if (!r.building && B.rooms[r.type].housing) n += B.rooms[r.type].people;
  return n;
}

/** Experiência necessária para sair do nível `level`. */
export const xpNeeded = (B, level) => Math.round(B.residents.xpBase * B.residents.xpRate ** (level - 1));

/** Multiplicador de renda dado pelo nível dos moradores. */
export const residentBonus = (B, state) => 1 + B.residents.incomeBonusPerLevel * (state.resident.level - 1);

/** Soma `dt` segundos de convivência e sobe de nível quando der. */
export function gainResidentXp(B, state, dt, people = residentCount(B, state)) {
  const r = state.resident;
  if (r.level >= B.residents.maxLevel) return;
  r.xp += people * dt; // `people`: quem já morava no começo do intervalo
  while (r.level < B.residents.maxLevel && r.xp >= xpNeeded(B, r.level)) {
    r.xp -= xpNeeded(B, r.level);
    r.level += 1;
  }
}

/** Condição que falta para liberar a sala, em texto, ou null se já está liberada. */
export function lockReason(B, state, type) {
  const u = B.rooms[type].unlock;
  if (!u) return null;
  if (u.residents && residentCount(B, state) < u.residents) return `Precisa de ${u.residents} moradores`;
  if (u.residentLevel && state.resident.level < u.residentLevel) return `Precisa de moradores nível ${u.residentLevel}`;
  return null;
}

/** Tipos de sala já liberados. */
export const unlockedTypes = (B, state) => Object.keys(B.rooms).filter((t) => !B.rooms[t].wip && !lockReason(B, state, t));
