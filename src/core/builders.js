// Pedreiros: os primeiros `state.builders` jobs da fila trabalham ao mesmo tempo.

function complete(B, state, job) {
  if (job.kind === 'floor') {
    state.floors.push({ rooms: [] });
  } else if (job.kind === 'elevator') {
    state.elevators = (state.elevators ?? 0) + 1;
  } else if (job.kind === 'upgrade') {
    const room = state.floors[job.floor - 1]?.rooms.find((r) => r.id === job.roomId);
    if (room) room.level = Math.max(room.level, job.toLevel); // a renda só sobe na entrega
  } else {
    const room = state.floors[job.floor - 1].rooms.find((r) => r.id === job.roomId);
    if (room) room.building = false;
  }
}

/** Avança as obras em `dt` segundos, tratando cada conclusão no instante certo. */
export function advanceJobs(B, state, dt) {
  let left = dt;
  while (left > 1e-9 && state.jobs.length) {
    const active = state.jobs.slice(0, state.builders);
    const step = Math.min(left, ...active.map((j) => j.remaining));
    for (const j of active) j.remaining -= step;
    left -= step;
    for (const j of active) {
      if (j.remaining <= 1e-9) {
        complete(B, state, j);
        state.jobs.splice(state.jobs.indexOf(j), 1);
      }
    }
  }
}

/** Obras em andamento (a ordem importa: as primeiras têm pedreiro). */
export const activeJobs = (state) => state.jobs.slice(0, state.builders);
