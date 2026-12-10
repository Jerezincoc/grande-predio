import { describe, expect, it } from 'vitest';
import { buildFloor, buildRoom, canBuildFloor, collectRoom, hireBuilder, upgradeCentral } from '../src/core/actions.js';
import { collection, floorCost, incomePerSecond, roomCost, stockCap, totalCapacity } from '../src/core/econ.js';
import { lockReason, residentCount, unlockedTypes, xpNeeded } from '../src/core/residents.js';
import { applyOffline } from '../src/core/offline.js';
import { SAVE_VERSION } from '../src/core/state.js';
import { QUARANTINE_KEY, SAVE_KEY, load, migrate, quarantinedSaves, save, saveGame, wipe } from '../src/core/save.js';
import { safeStorage } from '../src/core/storage.js';
import { diffAway, snapshot } from '../src/core/away.js';
import { advance } from '../src/core/sim.js';
import { roomAt } from '../src/core/grid.js';
import { B, BFree, addRoom, memStorage, newState } from './helpers.js';

describe('construção', () => {
  it('constrói sala: cobra, ocupa a vaga e só rende depois da obra', () => {
    const s = newState();
    const cost = roomCost(B, s, 1, 'apto');
    expect(buildRoom(B, s, 1, 0, 'apto').ok).toBe(true);
    expect(s.money).toBe(B.startMoney - cost);
    expect(s.floors[0].rooms[0].building).toBe(true);
    advance(B, s, B.rooms.apto.baseTime + 1);
    expect(s.floors[0].rooms[0].building).toBe(false);
    expect(s.jobs).toHaveLength(0);
    advance(B, s, 10);
    expect(s.floors[0].rooms[0].stock).toBeGreaterThan(0); // sem Central: renda fica na sala

  });
  it('recusa vaga ocupada, sala inexistente e falta de dinheiro', () => {
    const s = newState();
    buildRoom(B, s, 1, 0, 'apto');
    expect(buildRoom(B, s, 1, 1, 'apto').ok).toBe(false); // espaço 1 já é da primeira sala
    expect(buildRoom(B, s, 9, 0, 'apto').ok).toBe(false);
    s.money = 1;
    expect(buildRoom(B, s, 1, 6, 'loja').ok).toBe(false);
  });
  it('constrói andar novo, um por vez', () => {
    const s = newState({ money: 1000 });
    expect(buildFloor(B, s).ok).toBe(true);
    expect(s.money).toBe(1000 - floorCost(B, 2));
    expect(canBuildFloor(B, s).ok).toBe(false);
    advance(B, s, 60);
    expect(s.floors).toHaveLength(2);
    expect(canBuildFloor(B, s).ok).toBe(true);
  });
  it('um pedreiro faz uma obra por vez; dois fazem duas', () => {
    const a = newState({ money: 1000 });
    buildRoom(B, a, 1, 0, 'apto');
    buildRoom(B, a, 1, 4, 'apto');
    advance(B, a, B.rooms.apto.baseTime + 0.5);
    expect(a.jobs).toHaveLength(1);
    const b = newState({ money: 1000 });
    hireBuilder(B, b, 0);
    buildRoom(B, b, 1, 0, 'apto');
    buildRoom(B, b, 1, 4, 'apto');
    advance(B, b, B.rooms.apto.baseTime * 1.1 + 0.5);
    expect(b.jobs).toHaveLength(0);
  });
  it('a obra termina mesmo com passo grande, e a renda só conta depois', () => {
    const big = newState();
    buildRoom(B, big, 1, 0, 'apto');
    advance(B, big, 100, undefined, 100);
    expect(big.jobs).toHaveLength(0);
    const fine = newState();
    addRoom(fine, 1, 'central', 6); // Central: a renda cai direto no caixa
    buildRoom(B, fine, 1, 0, 'apto');
    advance(B, fine, 100, undefined, 1);
    // tolerância de um passo (1 s): a obra termina no meio do passo
    expect(Math.abs(fine.stats.earned - B.rooms.apto.income * (100 - B.rooms.apto.baseTime))).toBeLessThanOrEqual(B.rooms.apto.income + 1e-6);
  });
});

describe('grade de 12 espaços', () => {
  const rooms = (s) => s.floors[0].rooms.map((r) => [r.type, r.x]);
  it('salas ocupam vários espaços e não se sobrepõem', () => {
    const s = newState({ money: 1e6 });
    expect(buildRoom(BFree, s, 1, 0, 'familiar').ok).toBe(true); // 5 espaços: 0..4
    expect(buildRoom(BFree, s, 1, 3, 'apto').ok).toBe(false); // espaço 3 ocupado
    expect(buildRoom(BFree, s, 1, 5, 'loja').ok).toBe(true);
  });
  it('desliza para a esquerda para caber no vão', () => {
    const s = newState({ money: 1e6 });
    buildRoom(BFree, s, 1, 0, 'familiar'); // 0..4, vão 5..11 = 7 espaços
    buildRoom(BFree, s, 1, 10, 'loja'); // 4 espaços tocando o espaço 10: desliza para x=8
    expect(rooms(s)).toContainEqual(['loja', 8]);
  });
  it('recusa o que não cabe no vão', () => {
    const s = newState({ money: 1e6 });
    buildRoom(BFree, s, 1, 0, 'familiar'); // 0..4
    buildRoom(BFree, s, 1, 5, 'familiar'); // 5..9
    expect(buildRoom(BFree, s, 1, 10, 'loja').ok).toBe(false); // vão de 2, padaria pede 4
  });
  it('mercado ocupa 4 espaços em 2 andares: precisa do andar de cima e o bloqueia', () => {
    const s = newState({ money: 1e6 });
    expect(buildRoom(BFree, s, 1, 0, 'mercado').ok).toBe(false); // ainda não há andar 2
    s.floors.push({ rooms: [] });
    expect(buildRoom(BFree, s, 1, 0, 'mercado').ok).toBe(true);
    expect(roomAt(BFree, s, 2, 3)?.type).toBe('mercado'); // o andar de cima também é do mercado
    expect(buildRoom(BFree, s, 2, 1, 'apto').ok).toBe(false);
    expect(buildRoom(BFree, s, 2, 4, 'apto').ok).toBe(true);
  });
  it('não constrói a sala alta se o andar de cima já tem algo no caminho', () => {
    const s = newState({ money: 1e6 });
    s.floors.push({ rooms: [] });
    buildRoom(BFree, s, 2, 0, 'apto'); // ocupa 0..1 no andar 2
    expect(buildRoom(BFree, s, 1, 0, 'mercado').ok).toBe(false);
    expect(buildRoom(BFree, s, 1, 3, 'mercado').ok).toBe(true); // tocando no 3: x=3, 3..6 está livre no andar 2
  });
  it('lobby só no térreo e só um', () => {
    const s = newState({ money: 1e6 });
    s.floors.push({ rooms: [] });
    expect(buildRoom(BFree, s, 2, 0, 'lobby').ok).toBe(false);
    expect(buildRoom(BFree, s, 1, 0, 'lobby').ok).toBe(true);
    expect(buildRoom(BFree, s, 1, 6, 'lobby').ok).toBe(false);
  });
  it('as salas somam no máximo 12 espaços por andar', () => {
    const s = newState({ money: 1e9 });
    for (let c = 0; c < 12; c++) buildRoom(BFree, s, 1, c, 'apto');
    const used = s.floors[0].rooms.reduce((n, r) => n + B.rooms[r.type].cells, 0);
    expect(used).toBeLessThanOrEqual(B.cellsPerFloor);
    expect(used).toBe(12);
  });
});

describe('coleta e Central de Cobrança', () => {
  it('sem Central a renda fica na sala até o teto, e tocar coleta', () => {
    const s = newState();
    const r = addRoom(s, 1, 'apto', 0);
    advance(B, s, 10);
    expect(s.money).toBe(B.startMoney);
    expect(r.stock).toBeCloseTo(B.rooms.apto.income * 10);
    advance(B, s, 100000, undefined, 100);
    expect(r.stock).toBeCloseTo(stockCap(B, 'apto', 1)); // não passa do teto
    const before = s.money;
    const got = collectRoom(s, 1, r.id);
    expect(got.ok).toBe(true);
    expect(s.money).toBe(before + got.amount);
    expect(collectRoom(s, 1, r.id).ok).toBe(false); // já coletada
  });
  it('com Central, a sala atendida paga direto no caixa', () => {
    const s = newState();
    addRoom(s, 1, 'central', 6);
    const r = addRoom(s, 1, 'apto', 0);
    advance(B, s, 10);
    expect(r.stock).toBe(0);
    expect(s.money).toBeCloseTo(B.startMoney + B.rooms.apto.income * 10);
  });
  it('a capacidade acaba: as salas mais novas ficam manuais até haver outra central', () => {
    const s = newState();
    for (let i = 0; i < 3; i++) s.floors.push({ rooms: [] });
    addRoom(s, 1, 'central', 9);
    const cap = B.rooms.central.central.baseCapacity;
    const each = B.rooms.apto.people;
    const n = Math.floor(cap / each); // cabem n apartamentos; o seguinte fica manual
    const rooms = Array.from({ length: n + 1 }, (_, i) => addRoom(s, 1 + Math.floor(i / 4), 'apto', (i % 4) * 2));
    let c = collection(B, s);
    expect(c.capacity).toBe(cap);
    expect(c.used).toBe(n * each);
    expect(c.auto.has(rooms[0].id)).toBe(true);
    expect(c.auto.has(rooms[n].id)).toBe(false);
    addRoom(s, 4, 'central', 9); // outra central
    c = collection(B, s);
    expect(c.capacity).toBe(2 * cap);
    expect(c.auto.has(rooms[n].id)).toBe(true);
  });
  it('melhorar a Central aumenta a capacidade e respeita o nível máximo', () => {
    const s = newState({ money: 1e9 });
    const c = addRoom(s, 1, 'central', 0);
    const base = totalCapacity(B, s);
    expect(upgradeCentral(B, s, 1, c.id).ok).toBe(true);
    expect(totalCapacity(B, s)).toBe(base + B.rooms.central.central.perLevel);
    for (let i = 0; i < 10; i++) upgradeCentral(B, s, 1, c.id);
    expect(c.level).toBe(B.rooms.central.central.maxLevel);
    expect(upgradeCentral(B, s, 1, c.id).ok).toBe(false);
  });
  it('save da versão 2 migra sem perder as salas', () => {
    const s = newState();
    addRoom(s, 1, 'apto', 0);
    const old = JSON.parse(JSON.stringify(s));
    old.version = 2;
    delete old.floors[0].rooms[0].stock;
    delete old.floors[0].rooms[0].level;
    const back = migrate(B, old);
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.tutorial.step).toBeGreaterThan(0); // save antigo não repete o tutorial
    expect(back.resident).toEqual({ xp: 0, level: 1 });
    expect(back.floors[0].rooms[0]).toMatchObject({ type: 'apto', stock: 0, level: 1 });
  });
});

describe('moradores', () => {
  it('só moradias prontas contam como moradores', () => {
    const s = newState();
    addRoom(s, 1, 'apto', 0);
    addRoom(s, 1, 'familiar', 2, { building: true });
    expect(residentCount(B, s)).toBe(B.rooms.apto.people);
  });
  it('salas ficam bloqueadas até haver moradores suficientes', () => {
    const s = newState({ money: 1e6 });
    expect(lockReason(B, s, 'banca')).toMatch(/moradores/);
    expect(buildRoom(B, s, 1, 4, 'banca').ok).toBe(false);
    addRoom(s, 1, 'apto', 0);
    addRoom(s, 1, 'apto', 2); // 4 moradores
    expect(lockReason(B, s, 'banca')).toBeNull();
    expect(buildRoom(B, s, 1, 4, 'banca').ok).toBe(true);
    expect(unlockedTypes(B, s)).toContain('banca');
    expect(unlockedTypes(B, s)).toContain('gerador'); // subsolo e serviços já são jogáveis (sem wip)
  });
  it('convivência dá experiência, sobe de nível e aumenta a renda', () => {
    const s = newState();
    addRoom(s, 1, 'apto', 0);
    const base = incomePerSecond(B, s, 'dia');
    advance(B, s, xpNeeded(B, 1) / B.rooms.apto.people + 1, undefined, 1);
    expect(s.resident.level).toBe(2);
    expect(incomePerSecond(B, s, 'dia')).toBeGreaterThan(base);
  });
  it('sala que exige nível de moradores só abre no nível', () => {
    const s = newState({ money: 1e6 });
    for (let i = 0; i < 6; i++) addRoom(s, 1, 'familiar', 0); // moradores de sobra (só estado)
    const need = B.rooms.mercado.unlock.residentLevel;
    expect(lockReason(B, s, 'mercado')).toMatch(new RegExp(`nível ${need}`));
    s.resident.level = need;
    expect(lockReason(B, s, 'mercado')).toBeNull();
  });
  it('o nível para no máximo', () => {
    const s = newState();
    addRoom(s, 1, 'familiar', 0);
    s.resident.level = B.residents.maxLevel;
    advance(B, s, 1000, undefined, 100);
    expect(s.resident.level).toBe(B.residents.maxLevel);
  });
});

describe('offline e save', () => {
  it('offline rende pela taxa reduzida e respeita o teto', () => {
    const mk = () => {
      const s = newState();
      addRoom(s, 1, 'central', 6);
      addRoom(s, 1, 'apto', 0);
      return s;
    };
    const on = mk();
    advance(B, on, 100, undefined, 10);
    const off = mk();
    const r = applyOffline(B, off, 100);
    expect(on.stats.earned).toBeGreaterThan(0);
    expect(r.earned).toBeCloseTo(on.stats.earned * B.offline.incomeRate, 3);
    const long = applyOffline(B, mk(), 100 * 3600);
    expect(long.seconds).toBe(B.offline.capHours * 3600);
    expect(applyOffline(B, mk(), 5)).toBeNull();
  });
  it('salva e carrega o mesmo estado', () => {
    const st = memStorage();
    const s = newState({ shop: { queue: 1, deposit: 1 } });
    buildRoom(B, s, 1, 0, 'loja');
    expect(save(st, s, 123)).toBe(true);
    const back = load(B, st);
    expect(back).toEqual(s);
    expect(back.savedAt).toBe(123);
  });
  it('rejeita save quebrado ou de versão futura', () => {
    const st = memStorage();
    st.setItem('grande-predio:save', '{lixo');
    expect(load(B, st)).toBeNull();
    expect(migrate(B, { version: 99, floors: [{}], jobs: [], money: 1, time: 0 })).toBeNull();
    expect(migrate(B, { version: 1, floors: [{}], jobs: [], money: 1, time: 0 })).toBeNull();
    expect(migrate(B, { version: 5 })).toBeNull();
  });
});

describe('save adulterado', () => {
  const put = (obj) => { const st = memStorage(); st.setItem('grande-predio:save', JSON.stringify(obj)); return st; };
  const base = () => ({ version: 4, time: 100, money: 50, builders: 1, nextJobId: 1, nextRoomId: 2, resident: { xp: 0, level: 1 }, floors: [{ rooms: [] }], jobs: [], stats: { earned: 0 }, savedAt: 1 });
  it('andar sem lista de salas e sala de tipo desconhecido não travam o jogo', () => {
    const a = load(B, put({ ...base(), floors: [{}] }));
    expect(a.floors[0].rooms).toEqual([]);
    const b = load(B, put({ ...base(), floors: [{ rooms: [{ id: 1, type: 'fantasma', x: 0 }, { id: 2, type: 'apto', x: 0 }, { id: 3, type: 'apto', x: 99 }] }] }));
    expect(b.floors[0].rooms.map((r) => r.id)).toEqual([2]);
    expect(b.floors[0].rooms[0]).toMatchObject({ stock: 0, level: 1 });
  });
  it('números inválidos e obras quebradas são corrigidos', () => {
    const s = load(B, put({ ...base(), money: -5, jobs: [{}, { id: 1, kind: 'floor', floor: 2, remaining: 5, total: 10 }] }));
    expect(s.money).toBe(0);
    expect(s.jobs).toHaveLength(1);
  });
});

describe('cópia do save ilegível', () => {
  it('guarda cada texto original, inclusive após sobrescrever e apagar o save ativo', () => {
    const st = memStorage();
    const future = '{ "version": 99, "rev": 800 }';
    const broken = '{lixo';
    st.setItem(SAVE_KEY, future);
    expect(load(B, st)).toBeNull();
    expect(st.key(1)).toMatch(new RegExp(`^${QUARANTINE_KEY}:`));
    expect(st.getItem(st.key(1))).toBe(future);
    expect(st.getItem(SAVE_KEY)).toBe(future);
    expect(saveGame(st, newState(), 5).status).toBe('ok');
    st.setItem(SAVE_KEY, broken);
    expect(wipe(st)).toBe('ok');
    expect(st.getItem(SAVE_KEY)).toBeNull();
    expect(quarantinedSaves(B, st)).toEqual([future, broken]);
  });

  it('preserva o texto ativo quando o navegador não confirma a cópia', () => {
    const st = memStorage();
    st.setItem(SAVE_KEY, '');
    const set = st.setItem;
    st.setItem = (key, value) => { if (key === SAVE_KEY) set(key, value); };
    expect(load(B, st)).toBeNull();
    expect(saveGame(st, newState(), 5).status).toBe('failed');
    expect(wipe(st)).toBe('failed');
    expect(st.getItem(SAVE_KEY)).toBe('');
    expect(quarantinedSaves(B, st)).toEqual(['']);
  });
});

describe('correções de progressão', () => {
  it('sala recém-pronta não recebe renda do intervalo inteiro (passo grande, obra no meio)', () => {
    const s = newState({ time: 0 });
    buildRoom(B, s, 1, 0, 'apto'); // 6 s de obra, renda 0,40/s
    const r = s.floors[0].rooms[0];
    advance(B, s, 20, undefined, 20); // um só passo de 20 s: 14 s prontos
    expect(r.stock).toBeCloseTo(0.4 * 14, 5);
  });
  it('o tempo offline só paga a renda depois da obra (jobsMult e incomeMult)', () => {
    const s = newState();
    buildRoom(B, s, 1, 0, 'apto');
    const r = s.floors[0].rooms[0];
    applyOffline(B, s, 20);
    expect(r.stock).toBeCloseTo(0.4 * 14 * B.offline.incomeRate, 5);
  });
  it('um passo não atravessa a virada de fase: o comércio perde só o tempo noturno', () => {
    const s = newState({ time: 0 });
    addRoom(s, 1, 'banca', 0);
    const d = (B.clock.nightFrom - B.clock.startHour) / 24 * B.clock.cycleSeconds; // início da noite
    s.time = d - 10;
    advance(B, s, 20, undefined, 20);
    const full = (rate) => B.rooms.banca.income * rate;
    const expected = full(B.rooms.banca.mult.entardecer) * 10 + full(B.rooms.banca.mult.noite) * 10;
    expect(s.floors[0].rooms[0].stock).toBeCloseTo(expected, 4);
  });
  it('escritório: no máximo 2 por andar, e 1 acima do 25º', () => {
    const s = newState({ money: 1e9 });
    s.floors = Array.from({ length: 30 }, () => ({ rooms: [] }));
    for (const x of [0, 3]) expect(buildRoom(BFree, s, 3, x, 'escritorio').ok).toBe(true);
    const third = buildRoom(BFree, s, 3, 6, 'escritorio');
    expect(third.ok).toBe(false);
    expect(third.reason).toMatch(/2 escrit/i);
    expect(buildRoom(BFree, s, 26, 0, 'escritorio').ok).toBe(true);
    expect(buildRoom(BFree, s, 26, 3, 'escritorio').ok).toBe(false);
  });
  it('Lobby: vai ao térreo e só sobe para o 2º andar se o térreo não tiver mais 6 espaços', () => {
    const s = newState({ money: 1e9 });
    s.floors.push({ rooms: [] });
    expect(buildRoom(BFree, s, 2, 0, 'lobby').ok).toBe(false); // térreo livre: tem de ser lá
    for (const x of [0, 2, 4, 6, 8]) addRoom(s, 1, 'apto', x, { building: false }); // sobra 1 espaço
    expect(buildRoom(BFree, s, 2, 0, 'lobby').ok).toBe(true);
    expect(buildRoom(BFree, s, 3, 0, 'lobby').ok).toBe(false);
  });
});

describe('persistência', () => {
  const T0 = 1_700_000_000_000;
  it('grava a data simulada, não a do relógio, e confirma lendo de volta', () => {
    const st = memStorage(); const s = newState();
    const r = saveGame(st, s, T0 - 5000);
    expect(r.status).toBe('ok');
    expect(s.savedAt).toBe(T0 - 5000);
    expect(load(B, st).savedAt).toBe(T0 - 5000);
  });
  it('escrita recusada: não diz que salvou e mantém o horário do último sucesso', () => {
    const st = memStorage(); const s = newState();
    saveGame(st, s, 1000);
    st.setItem = () => { throw new Error('QuotaExceededError'); };
    const r = saveGame(st, s, 123456);
    expect(r.status).toBe('failed');
    expect(s.savedAt).toBe(1000);
    expect(save(st, s, 123456)).toBe(false);
  });
  it('armazenamento só em memória é avisado como temporário', () => {
    const st = { ...memStorage(), durable: false };
    const s = newState();
    expect(saveGame(st, s, 5).status).toBe('temporary');
    expect(s.savedAt).toBe(0);
  });
  it('continua salvando depois de cair para o Map de safeStorage', () => {
    const st = safeStorage(); // o ambiente Node não tem window.localStorage
    const s = newState();
    expect(st.durable).toBe(false);
    expect(saveGame(st, s, 5).status).toBe('temporary');
    expect(saveGame(st, s, 10).status).toBe('temporary');
    expect(s.rev).toBe(2);
    expect(load(B, st)).toMatchObject({ rev: 2, savedAt: 10 });
  });
  it('gravação que não persiste (lê de volta diferente) é falha', () => {
    const st = memStorage(); st.setItem = () => {};
    expect(saveGame(st, newState(), 5).status).toBe('failed');
  });
  it('aba atrasada não sobrescreve o save mais novo de outra aba', () => {
    const st = memStorage();
    const a = newState(); saveGame(st, a, 1000);
    const b = load(B, st); // a segunda aba carrega a mesma partida
    buildRoom(B, a, 1, 0, 'apto'); expect(saveGame(st, a, 2000).status).toBe('ok'); // aba A constrói e salva
    expect(saveGame(st, b, 3000).status).toBe('conflict'); // aba B, com o estado antigo, é barrada
    const kept = load(B, st);
    expect(kept.floors[0].rooms).toHaveLength(1); // a construção continua lá
    expect(kept.savedAt).toBe(2000);
  });
  it('confere novamente a revisão depois de serializar e antes de escrever', () => {
    const st = memStorage();
    const a = newState(); saveGame(st, a, 1000);
    const b = load(B, st);
    Object.defineProperty(b, 'money', { enumerable: true, get() {
      a.money = 200;
      expect(saveGame(st, a, 2000).status).toBe('ok');
      return 100;
    } });
    expect(saveGame(st, b, 3000).status).toBe('conflict');
    expect(load(B, st)).toMatchObject({ money: 200, savedAt: 2000, rev: 2 });
  });
  it('ocultar → salvar → reabrir credita a ausência uma vez só', () => {
    const st = memStorage(); const s = newState({ money: 1000 });
    addRoom(s, 1, 'apto', 0);
    // a aba parou de simular em T0 (escondida); o intervalo periódico gravou 10 min depois, mas com a data simulada
    saveGame(st, s, T0);
    const reopened = load(B, st);
    const away = applyOffline(B, reopened, (T0 + 600_000 - reopened.savedAt) / 1000);
    expect(away.seconds).toBe(600);
    expect(reopened.floors[0].rooms[0].stock).toBeGreaterThan(0);
    // gravar de novo sem simular não adianta a data: a ausência não é creditada em dobro
    saveGame(st, reopened, T0 + 600_000);
    expect(load(B, st).savedAt).toBe(T0 + 600_000);
  });
  it('save v5 antigo migra até a versão atual sem perder nada', () => {
    const old = { ...newState(), version: 5 }; delete old.rev; delete old.gems; delete old.missions; delete old.shop;
    const m = migrate(B, old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.rev).toBe(0);
    expect(m.gems).toBe(0);
    expect(m.missions.done).toEqual([]);
  });
});

describe('resumo de retorno', () => {
  it('estoque já cheio: nada novo cabe, mas o saldo disponível aparece', () => {
    const s = newState();
    const room = addRoom(s, 1, 'apto', 0);
    room.stock = stockCap(B, 'apto', 1); // cheio
    const before = snapshot(s);
    const r = applyOffline(B, s, 600);
    const away = diffAway(before, snapshot(s), r);
    expect(away.stored).toBe(0);
    expect(away.available).toBeCloseTo(stockCap(B, 'apto', 1), 5);
    expect(away.produced).toBeGreaterThan(0);
    expect(away.wasted).toBeCloseTo(away.produced, 5); // tudo foi perdido no teto
  });
  it('separa o que a Central cobrou do que ficou nas salas', () => {
    const s = newState();
    addRoom(s, 1, 'central', 0, { level: 1 });
    addRoom(s, 1, 'apto', 3);
    const before = snapshot(s);
    const r = applyOffline(B, s, 100);
    const away = diffAway(before, snapshot(s), r);
    expect(away.earned).toBeGreaterThan(0);
    expect(away.stored).toBe(0);
    expect(away.produced).toBeCloseTo(away.earned, 5);
  });
});
