import { newTutorial } from './tutorial.js';

export const SAVE_VERSION = 8;

/**
 * Estado do jogo: só dados simples (serializável em JSON).
 * floors[i] é o andar i+1 (o térreo é o andar 1). rooms: [{ id, type, x, building, stock, level }] (stock = renda ainda não coletada; level = nível,
 * usado pela Central de Cobrança), com x = primeiro
 * espaço da sala na grade (ver grid.js).
 * jobs é a fila de obras: { id, kind, floor, roomId?, remaining, total }; floor negativo = subsolo (-1 = B1);
 * kind 'dig' é a escavação do subsolo `floor` (negativo).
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
    basements: [], // subsolos: basements[0] é o B1 (piso -1); cada um tem rooms como um andar

    jobs: [],
    gems: 0,
    shop: { queue: 0, deposit: 0 }, // compras com gemas (vagas extras de fila e depósitos de ausência)
    missions: { done: [], recent: [] }, // ids concluídos (únicos) e as últimas concluídas, para o aviso
    stats: { earned: 0, earnedActive: 0, collects: 0, gemsEarned: 0, gemsSpent: 0 }, // earnedActive = lucro com o jogo aberto (sem o offline)
    elevators: 0, // cabines de elevador prontas (ver elevator.js)
    lobby: null, // acesso do térreo, fora da grade
    tutorial: newTutorial(),
    savedAt: 0, // relógio real (ms) até onde este estado foi simulado
    rev: 0, // revisão gravada: sobe a cada save confirmado, e uma aba atrasada não sobrescreve uma mais nova
  };
}
