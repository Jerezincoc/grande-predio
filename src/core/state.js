import { newTutorial } from './tutorial.js';

export const SAVE_VERSION = 6;

/**
 * Estado do jogo: só dados simples (serializável em JSON).
 * floors[i] é o andar i+1 (o térreo é o andar 1). rooms: [{ id, type, x, building, stock, level }] (stock = renda ainda não coletada; level = nível,
 * usado pela Central de Cobrança), com x = primeiro
 * espaço da sala na grade (ver grid.js).
 * jobs é a fila de obras: { id, kind: 'floor'|'room', floor, roomId?, remaining, total }.
 */
export function createState(B) {
  return {
    version: SAVE_VERSION,
    time: 0,
    money: B.startMoney,
    builders: B.builders.start,
    nextJobId: 1,
    nextRoomId: 1,
    resident: { xp: 0, level: 1 },
    floors: [{ rooms: [] }],
    jobs: [],
    stats: { earned: 0, collects: 0 },
    tutorial: newTutorial(),
    savedAt: 0, // relógio real (ms) até onde este estado foi simulado
    rev: 0, // revisão gravada: sobe a cada save confirmado, e uma aba atrasada não sobrescreve uma mais nova
  };
}
