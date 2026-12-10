import { levelOf } from './grid.js';

// Pedreiros: os primeiros `state.builders` jobs da fila trabalham ao mesmo tempo.

function complete(B, state, job) {
  if (job.kind === 'floor') {
    state.floors.push({ rooms: [] });
  } else if (job.kind === 'dig') {
    state.basements.push({ rooms: [] });
  } else if (job.kind === 'elevator') {
    state.elevators = (state.elevators ?? 0) + 1;
  } else if (job.kind === 'lobby') {
    if (state.lobby?.id === job.roomId) state.lobby.building = false;
  } else if (job.kind === 'upgrade') {
    const room = levelOf(state, job.floor)?.rooms.find((r) => r.id === job.roomId);
    if (room) room.level = Math.max(room.level, job.toLevel); // a renda só sobe na entrega
  } else {
    const room = levelOf(state, job.floor)?.rooms.find((r) => r.id === job.roomId);
    if (room) room.building = false;
  }
}

export const pendingFloorJob = (state) => state.jobs.find((j) => j.kind === 'floor');
export const pendingDigJob = (state) => state.jobs.find((j) => j.kind === 'dig');

/**
 * Avança as obras em `dt` segundos, tratando cada conclusão no instante certo.
 * Devolve { roomId: segundos de `dt` que sobraram depois da conclusão } para as salas que ficaram prontas
 * agora (quem soma renda usa isso para só pagar o tempo em que a sala já estava pronta).
 */
export function advanceJobs(B, state, dt) {
  let left = dt;
  const finished = {};
  while (left > 1e-9 && state.jobs.length) {
    const active = state.jobs.slice(0, state.builders);
    const step = Math.min(left, ...active.map((j) => j.remaining));
    for (const j of active) j.remaining -= step;
    left -= step;
    for (const j of active) {
      if (j.remaining <= 1e-9) {
        complete(B, state, j);
        if (j.kind === 'room') finished[j.roomId] = left;
        state.jobs.splice(state.jobs.indexOf(j), 1);
      }
    }
  }
  return finished;
}

/** Conclui uma obra agora (pedreiro ou fila): usado pela aceleração com gemas. */
export function finishJob(B, state, job) {
  complete(B, state, job);
  state.jobs.splice(state.jobs.indexOf(job), 1);
}

/** Obras em andamento (a ordem importa: as primeiras têm pedreiro). */
export const activeJobs = (state) => state.jobs.slice(0, state.builders);
