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
    stored: Math.max(0, after.stock - before.stock), // ficou guardado nas salas, falta coletar
    capped: r.capped,
    newRooms: [...after.rooms].filter((id) => !before.rooms.has(id)).length,
    newFloors: after.floors - before.floors,
    levelUps: after.level - before.level,
  };
}
