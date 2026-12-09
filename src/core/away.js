// Resumo do que aconteceu enquanto o jogador esteve fora (usado na tela "Bem-vindo de volta").

/** Fotografia do que interessa mostrar antes/depois do tempo offline. */
export function snapshot(state) {
  const rooms = new Set();
  let stock = 0;
  for (const f of state.floors) for (const r of f.rooms) if (!r.building) { rooms.add(r.id); stock += r.stock ?? 0; }
  return { rooms, stock, floors: state.floors.length, level: state.resident.level };
}

/** Compara duas fotografias. */
export function diffAway(before, after, r) {
  return {
    seconds: r.seconds,
    earned: r.earned, // foi direto ao caixa (salas com Central)
    stored: r.report?.stored ?? Math.max(0, after.stock - before.stock), // juntado nas salas neste período
    produced: r.report?.produced ?? 0, // tudo o que as salas renderam no período
    wasted: r.report?.wasted ?? 0, // perdido porque o estoque da sala já estava cheio
    available: after.stock, // o que está nas salas agora esperando o toque (inclui o que já estava lá antes)
    capped: r.capped,
    newRooms: [...after.rooms].filter((id) => !before.rooms.has(id)).length,
    newFloors: after.floors - before.floors,
    levelUps: after.level - before.level,
  };
}
