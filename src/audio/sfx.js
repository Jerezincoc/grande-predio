// Efeitos: cada um é uma pequena receita de notas. Todos curtos (< 1,2 s) e suaves para não cansar.
import { engine, maxVoices, running } from './engine.js';
import { noise, tone } from './instruments.js';
import { mtof } from './rng.js';

const N = (m) => mtof(m);

const SEQ = (ctx, d, t, notes, o = {}) =>
  notes.forEach(([m, at = 0, dur = 0.1], i) => tone(ctx, d, t + at, { wave: 'p25', f: N(m), dur, vol: 0.12, r: 0.12, ...o }));

// ---- interface
const UI = {
  click: (c, d, t) => tone(c, d, t, { wave: 'p50', f: N(84), dur: 0.02, vol: 0.08, r: 0.03, lp: 3500 }),
  open: (c, d, t) => SEQ(c, d, t, [[72, 0, 0.04], [79, 0.05, 0.06]], { vol: 0.09, lp: 3000 }),
  close: (c, d, t) => SEQ(c, d, t, [[79, 0, 0.04], [72, 0.05, 0.06]], { vol: 0.08, lp: 2500 }),
  erro: (c, d, t) => SEQ(c, d, t, [[55, 0, 0.08], [52, 0.09, 0.14]], { wave: 'tri', vol: 0.16, lp: 1200 }),
  ligar: (c, d, t) => SEQ(c, d, t, [[67, 0, 0.05], [72, 0.06, 0.05], [76, 0.12, 0.1]], { vol: 0.09 }),
};

// ---- dinheiro. `pitch` sobe a escala quando há várias moedas seguidas (combo gostoso)
const PENTA = [0, 2, 4, 7, 9];
const coinNote = (k) => 83 + PENTA[k % 5] + 12 * Math.floor(k / 5 % 2);
const MONEY = {
  moeda: (c, d, t, o) => {
    const m = coinNote(o.pitch ?? 0);
    tone(c, d, t, { wave: 'p25', f: N(m), dur: 0.05, vol: 0.09, r: 0.05, lp: 4000 });
    tone(c, d, t + 0.05, { wave: 'p25', f: N(m + 7), dur: 0.12, vol: 0.09, r: 0.18, lp: 4000 });
    tone(c, d, t + 0.05, { wave: 'sine', f: N(m + 19), dur: 0.03, vol: 0.03, r: 0.2 });
  },
  moedaGrande: (c, d, t) => {
    SEQ(c, d, t, [[72, 0, 0.06], [76, 0.07, 0.06], [79, 0.14, 0.06], [84, 0.21, 0.25]], { vol: 0.11, lp: 4000 });
    tone(c, d, t + 0.21, { wave: 'sine', f: N(96), dur: 0.05, vol: 0.04, r: 0.5 });
  },
  caixa: (c, d, t) => { // caixa registradora: tlim + gaveta
    tone(c, d, t, { wave: 'sine', f: N(91), dur: 0.03, vol: 0.1, r: 0.5 });
    noise(c, d, t + 0.1, { bp: 900, q: 1.2, dur: 0.05, vol: 0.07 });
  },
};

// ---- obra
const OBRA = {
  martelo: (c, d, t) => {
    noise(c, d, t, { bp: 1500, q: 2, dur: 0.02, vol: 0.14, r: 0.04 });
    tone(c, d, t, { wave: 'p50', f: 190 * (0.95 + Math.random() * 0.1), slide: 90, dur: 0.05, vol: 0.12, r: 0.04, lp: 1500 });
  },
  serra: (c, d, t) => noise(c, d, t, { hp: 2500, lp: 6000, dur: 0.28, vol: 0.07, a: 0.04, r: 0.05 }),
  comecoObra: (c, d, t) => { // três marteladas e um apito de capacete
    [0, 0.13, 0.26].forEach((a, i) => OBRA.martelo(c, d, t + a));
    SEQ(c, d, t + 0.42, [[74, 0, 0.08], [81, 0.09, 0.14]], { wave: 'p50', vol: 0.07, lp: 2500 });
  },
  obraPronta: (c, d, t) => { // fanfarra de 4 notas, curta e fofa
    SEQ(c, d, t, [[72, 0, 0.09], [76, 0.1, 0.09], [79, 0.2, 0.09], [84, 0.3, 0.35]], { vol: 0.13 });
    SEQ(c, d, t, [[60, 0.3, 0.4]], { wave: 'tri', vol: 0.16 });
    tone(c, d, t + 0.3, { wave: 'sine', f: N(96), dur: 0.05, vol: 0.04, r: 0.7 });
  },
  andarPronto: (c, d, t) => {
    SEQ(c, d, t, [[60, 0, 0.1], [64, 0.1, 0.1], [67, 0.2, 0.1], [72, 0.3, 0.1], [76, 0.4, 0.1], [79, 0.5, 0.1], [84, 0.6, 0.5]], { vol: 0.12 });
    SEQ(c, d, t + 0.6, [[48, 0, 0.6], [55, 0, 0.6]], { wave: 'tri', vol: 0.14 });
  },
  contratar: (c, d, t) => SEQ(c, d, t, [[67, 0, 0.07], [71, 0.08, 0.07], [74, 0.16, 0.2]], { wave: 'p50', vol: 0.1 }),
};

// ---- virada do dia: o sino do prédio
const TURNO = {
  dia: (c, d, t) => SEQ(c, d, t, [[79, 0, 0.1], [84, 0.15, 0.1], [88, 0.3, 0.5]], { wave: 'sine', vol: 0.12, r: 0.9 }),
  entardecer: (c, d, t) => SEQ(c, d, t, [[77, 0, 0.1], [72, 0.18, 0.1], [69, 0.36, 0.6]], { wave: 'sine', vol: 0.11, r: 1 }),
  noite: (c, d, t) => SEQ(c, d, t, [[69, 0, 0.1], [64, 0.2, 0.1], [57, 0.4, 0.8]], { wave: 'sine', vol: 0.1, r: 1.1 }),
  janela: (c, d, t) => tone(c, d, t, { wave: 'p25', f: N(100 + Math.floor(Math.random() * 3) * 2), dur: 0.015, vol: 0.04, r: 0.08 }),
};

// ---- assinatura de cada sala (toque na sala pronta). Cada uma conta uma piada de som só.
const ROOM = {
  kitinete: (c, d, t) => SEQ(c, d, t, [[64, 0, 0.06], [64, 0.12, 0.06], [60, 0.24, 0.2]], { wave: 'tri', vol: 0.16 }), // micro-ondas apitando
  apto: (c, d, t) => SEQ(c, d, t, [[72, 0, 0.1], [67, 0.14, 0.2]], { wave: 'sine', vol: 0.13, r: 0.3 }), // campainha
  familiar: (c, d, t) => SEQ(c, d, t, [[72, 0, 0.05], [76, 0.07, 0.05], [79, 0.14, 0.05], [76, 0.21, 0.05], [72, 0.28, 0.12]], { vol: 0.1 }), // criança correndo
  apto_grande: (c, d, t) => { SEQ(c, d, t, [[60, 0, 0.3], [64, 0, 0.3], [67, 0, 0.3]], { wave: 'sine', vol: 0.08, r: 0.6 }); },
  banca: (c, d, t) => { noise(c, d, t, { bp: 4500, q: 0.8, dur: 0.12, vol: 0.05, a: 0.01 }); noise(c, d, t + 0.14, { bp: 4500, q: 0.8, dur: 0.1, vol: 0.04 }); }, // folhear jornal
  loja: (c, d, t) => SEQ(c, d, t, [[88, 0, 0.05], [84, 0.1, 0.4]], { wave: 'sine', vol: 0.12, r: 0.6 }), // sininho da porta
  mercado: (c, d, t) => { tone(c, d, t, { wave: 'p50', f: 2400, dur: 0.07, vol: 0.06, r: 0.02 }); MONEY.caixa(c, d, t + 0.2); }, // bip do leitor
  escritorio: (c, d, t) => { for (let i = 0; i < 7; i++) noise(c, d, t + i * (0.05 + (i % 3) * 0.02), { bp: 3200, q: 0.8, dur: 0.01, vol: 0.05 }); }, // teclado
  central: (c, d, t) => { MONEY.caixa(c, d, t); MONEY.caixa(c, d, t + 0.18); }, // cobrando
  lobby: (c, d, t) => tone(c, d, t, { wave: 'sine', f: N(93), dur: 0.05, vol: 0.12, r: 0.9 }), // ding do elevador
  area_verde: (c, d, t) => { // passarinho
    for (let i = 0; i < 3; i++) tone(c, d, t + i * 0.1, { wave: 'sine', f: 2600 + i * 150, slide: 3600, dur: 0.07, vol: 0.07, r: 0.03 });
  },
  faztudo: (c, d, t) => { OBRA.martelo(c, d, t); OBRA.martelo(c, d, t + 0.16); },
  lavanderia: (c, d, t) => noise(c, d, t, { lp: 900, dur: 0.5, vol: 0.09, a: 0.12, r: 0.2 }), // máquina girando
  seguranca: (c, d, t) => SEQ(c, d, t, [[79, 0, 0.06], [79, 0.1, 0.06]], { wave: 'p50', vol: 0.09, lp: 2000 }), // rádio
  creche: (c, d, t) => SEQ(c, d, t, [[84, 0, 0.05], [88, 0.06, 0.05], [91, 0.12, 0.05], [88, 0.18, 0.1]], { wave: 'sine', vol: 0.09, r: 0.15 }), // risadinha
  gerador: (c, d, t) => tone(c, d, t, { wave: 'saw', f: 55, dur: 0.4, vol: 0.12, lp: 300, vib: [18, 40], a: 0.08, r: 0.2 }), // ronco
  baterias: (c, d, t) => { tone(c, d, t, { wave: 'p50', f: 440, slide: 1760, dur: 0.18, vol: 0.08, lp: 3000 }); }, // carregando
};
const ROOM_DEFAULT = (c, d, t) => SEQ(c, d, t, [[72, 0, 0.06], [76, 0.07, 0.1]], { vol: 0.09 });

export const CATALOG = {
  ...Object.fromEntries(Object.entries(UI).map(([k, v]) => ['ui.' + k, v])),
  ...Object.fromEntries(Object.entries(MONEY).map(([k, v]) => ['money.' + k, v])),
  ...Object.fromEntries(Object.entries(OBRA).map(([k, v]) => ['obra.' + k, v])),
  ...Object.fromEntries(Object.entries(TURNO).map(([k, v]) => ['turno.' + k, v])),
  ...Object.fromEntries(Object.entries(ROOM).map(([k, v]) => ['sala.' + k, v])),
};

// limite de moedas por segundo: em ritmo alto vira "chuva" em vez de metralhadora
const last = {};
const MIN_GAP = { 'money.moeda': 0.07, 'obra.martelo': 0.08, 'ui.click': 0.03, 'turno.janela': 0.15 };

/** Toca um efeito pelo nome. Silencioso se o áudio não está liberado ou está mudo. */
export function play(name, opts = {}) {
  if (!running()) return false;
  const fn = CATALOG[name] ?? (name.startsWith('sala.') ? ROOM_DEFAULT : null);
  if (!fn) return false;
  const { ctx, bus } = engine;
  const now = ctx.currentTime;
  if (MIN_GAP[name] && now - (last[name] ?? -9) < MIN_GAP[name]) return false;
  last[name] = now;
  fn(ctx, bus.sfx, now + 0.01, opts);
  return true;
}
export const roomSound = (type) => 'sala.' + type;
