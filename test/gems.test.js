import { describe, expect, it } from 'vitest';
import { buildFloor, buildRoom, canBuildRoom, collectRoom } from '../src/core/actions.js';
import { buyBuilder, buyDeposit, buyQueueSlot, queueCapacity, rushCost, rushJob, shopPrices } from '../src/core/gems.js';
import { MISSIONS, gemsFor, isActive, missionBoard, updateMissions } from '../src/core/missions.js';
import { measure } from '../src/core/metrics.js';
import { applyOffline } from '../src/core/offline.js';
import { advance } from '../src/core/sim.js';
import { gameView } from '../src/core/view.js';
import { load, save } from '../src/core/save.js';
import { B, BFree, addRoom, memStorage, newState } from './helpers.js';

const fresh = (over = {}) => newState({ shop: { queue: 0, deposit: 0 }, ...over });

describe('gemas: só entram por missões', () => {
  it('o orçamento dos dados é o de docs/missoes: 221 missões e 331 gemas únicas', () => {
    expect(MISSIONS).toHaveLength(221);
    expect(MISSIONS.reduce((n, m) => n + gemsFor(B, m), 0)).toBe(331);
  });
  it('nada no jogo dá gema fora de missão: andar, obra e coleta não mexem no saldo', () => {
    const s = fresh({ money: 1e6 });
    buildFloor(B, s); advance(B, s, 100);
    addRoom(s, 1, 'apto', 0, { stock: 50 });
    collectRoom(s, 1, s.floors[0].rooms[0].id);
    expect(s.gems).toBe(0);
  });
  it('concluir uma missão paga gema e caixa uma só vez', () => {
    const s = fresh();
    addRoom(s, 1, 'apto', 0); addRoom(s, 1, 'apto', 2); addRoom(s, 1, 'kitinete', 4); // t4: 3 salas (R1)
    s.stats.collects = 1; // t2
    const done = updateMissions(B, s);
    expect(done.map((m) => m.id)).toEqual(expect.arrayContaining(['t1', 't2', 't3', 't4']));
    expect(s.gems).toBe(1);
    expect(s.stats.gemsEarned).toBe(1);
    const money = s.money;
    expect(updateMissions(B, s)).toEqual([]); // idempotente
    expect(s.gems).toBe(1);
    expect(s.money).toBe(money);
  });
  it('missão só aparece depois das suas requeridas', () => {
    const s = fresh();
    const gated = MISSIONS.find((m) => m.requer?.length && isActive(B, m));
    expect(gated).toBeTruthy();
    const ids = [missionBoard(B, s).main?.id, ...missionBoard(B, s).sides.map((m) => m.id)];
    expect(ids).not.toContain(gated.id);
  });
  it('ganho_sessoes conta o jogo aberto e não o offline', () => {
    const s = fresh();
    addRoom(s, 1, 'central', 0); addRoom(s, 1, 'apto', 3);
    advance(B, s, 100);
    const online = measure(B, s, 'ganho_sessoes');
    expect(online).toBeGreaterThan(0);
    applyOffline(B, s, 3600);
    expect(measure(B, s, 'ganho_sessoes')).toBe(online);
    expect(s.stats.earned).toBeGreaterThan(online);
  });
  it('missão batida durante a ausência é paga ao voltar', () => {
    const s = fresh({ money: 1e5 });
    buildRoom(B, s, 1, 0, 'apto');
    const r = applyOffline(B, s, 120);
    expect(r.missions.map((m) => m.id)).toContain('t1');
  });
  it('várias missões medem coisas que o jogo já tem; o resto fica inerte e declarado', () => {
    const ativas = MISSIONS.filter((m) => isActive(B, m));
    expect(ativas.length).toBeGreaterThan(100);
    expect(ativas.length).toBeLessThan(MISSIONS.length);
  });
});

describe('gemas: ralos', () => {
  it('pedreiro: 30, 60, 100, 150, 220 até o máximo de 6', () => {
    const s = fresh({ gems: 1000 });
    const paid = [];
    while (shopPrices(B, s).builder !== null) { const p = shopPrices(B, s).builder; expect(buyBuilder(B, s).ok).toBe(true); paid.push(p); }
    expect(paid).toEqual([30, 60, 100, 150, 220]);
    expect(s.builders).toBe(B.builders.max);
    expect(buyBuilder(B, s).ok).toBe(false);
    expect(s.gems).toBe(1000 - 560);
  });
  it('sem gema não compra e não gasta nada', () => {
    const s = fresh({ gems: 29 });
    const r = buyBuilder(B, s);
    expect(r.ok).toBe(false);
    expect(s.gems).toBe(29);
    expect(s.builders).toBe(1);
  });
  it('vaga de fila: a fila enche e a compra abre mais uma (25, 25)', () => {
    const s = fresh({ money: 1e6, gems: 100 });
    expect(queueCapacity(B, s)).toBe(2); // 1 pedreiro + 1 de base
    expect(buildRoom(BFree, s, 1, 0, 'kitinete').ok).toBe(true);
    expect(buildRoom(BFree, s, 1, 1, 'kitinete').ok).toBe(true);
    expect(canBuildRoom(BFree, s, 1, 2, 'kitinete')).toMatchObject({ ok: false, reason: expect.stringMatching(/fila/i) });
    expect(buyQueueSlot(B, s).ok).toBe(true);
    expect(buildRoom(BFree, s, 1, 2, 'kitinete').ok).toBe(true);
    expect(buyQueueSlot(B, s).ok).toBe(true);
    expect(buyQueueSlot(B, s).ok).toBe(false); // só 2
    expect(s.gems).toBe(50);
  });
  it('depósito de ausência: +2 h no teto offline por compra (30, 30)', () => {
    const s = fresh({ gems: 100 });
    addRoom(s, 1, 'central', 0); addRoom(s, 1, 'apto', 3);
    const long = 20 * 3600;
    expect(applyOffline(B, structuredClone(s), long).seconds).toBe(8 * 3600);
    buyDeposit(B, s); buyDeposit(B, s);
    expect(buyDeposit(B, s).ok).toBe(false);
    expect(applyOffline(B, s, long).seconds).toBe(12 * 3600);
    expect(s.gems).toBe(40);
  });
  it('aceleração: 1 gema por 10 min restantes; a obra termina na hora', () => {
    const s = fresh({ money: 1e6, gems: 10 });
    buildRoom(B, s, 1, 0, 'apto');
    const job = s.jobs[0];
    job.remaining = 1500; // 25 min
    expect(rushCost(B, job)).toBe(3);
    expect(rushJob(B, s, job.id).ok).toBe(true);
    expect(s.gems).toBe(7);
    expect(s.jobs).toHaveLength(0);
    expect(s.floors[0].rooms[0].building).toBe(false);
    expect(rushJob(B, s, 999).ok).toBe(false);
  });
});

describe('gemas: estado e save', () => {
  it('a visão para a interface mostra saldo, preços e missão principal', () => {
    const s = fresh({ gems: 35 });
    s.missions.done = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8']; // tutorial feito: entra a trilha Obras
    const v = gameView(B, s);
    expect(v.gems.balance).toBe(35);
    expect(v.gems.shop.builder).toEqual({ price: 30, canBuy: true });
    expect(v.gems.shop.queue).toEqual({ price: 25, canBuy: true });
    expect(v.queue).toEqual({ used: 0, capacity: 2, builders: 1 });
    expect(v.missions.main?.trilha).toBe('obras');
    expect(v.missions.total).toBe(221);
  });
  it('gemas, compras e missões sobrevivem ao save, e save adulterado é limpo', () => {
    const st = memStorage();
    const s = fresh({ gems: 12 });
    s.shop = { queue: 2, deposit: 1 }; s.missions.done = ['t1', 't2'];
    expect(save(st, s, 1)).toBe(true);
    const back = load(B, st);
    expect(back.gems).toBe(12);
    expect(back.shop).toEqual({ queue: 2, deposit: 1 });
    expect(back.missions.done).toEqual(['t1', 't2']);
    const bad = JSON.parse(st.getItem('grande-predio:save')); bad.gems = -5; bad.shop = { queue: 99, deposit: 'x' }; bad.missions = { done: [1, 'a', 'a'] };
    st.setItem('grande-predio:save', JSON.stringify(bad));
    const c = load(B, st);
    expect(c.gems).toBe(0);
    expect(c.shop).toEqual({ queue: 2, deposit: 0 });
    expect(c.missions.done).toEqual(['a']);
  });
});

describe('gemas: correções da revisão', () => {
  it('o 1º elevador paga 2 gemas uma única vez, inclusive offline e após recarregar', () => {
    const st = memStorage();
    const s = fresh();
    s.missions.done = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 'o01', 'o02', 'o03'].filter((id) => MISSIONS.some((m) => m.id === id));
    const before = s.gems;
    s.elevators = 1; // cabine entregue enquanto o jogador estava fora (state.elevators = cabines prontas)
    const r = applyOffline(B, s, 120);
    expect(r.missions.find((m) => m.id === 'o07')?.gems).toBe(2);
    expect(s.gems).toBeGreaterThanOrEqual(before + 2);
    const g = s.gems;
    updateMissions(B, s); expect(s.gems).toBe(g);
    save(st, s, 1);
    const back = load(B, st);
    updateMissions(B, back); expect(back.gems).toBe(g);
  });
  it('estoque juntado na ausência, sem Central, não vira ganho de sessão ao coletar', () => {
    const s = fresh();
    const room = addRoom(s, 1, 'apto', 0);
    applyOffline(B, s, 600);
    const off = Math.floor(room.stock);
    expect(off).toBeGreaterThan(0);
    collectRoom(s, 1, room.id);
    expect(s.stats.earnedActive).toBe(0);
    advance(B, s, 100); // agora com o jogo aberto
    const online = Math.floor(room.stock);
    collectRoom(s, 1, room.id);
    expect(s.stats.earnedActive).toBeLessThanOrEqual(online); // a sobra fracionária da ausência fica de fora
    expect(s.stats.earnedActive).toBeGreaterThan(online - 1);
  });
});
