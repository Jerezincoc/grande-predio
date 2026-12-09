// Capturas do jogo real (Chrome headless) em cenas fixas, para comparar antes/depois da arte.
// Uso: PW_DIR=/caminho/com/playwright-core node tools/captura/capturar.mjs <pasta-saida> [url]
//   (precisa do servidor: npm run dev -- --port 5199; Chrome em /usr/bin/google-chrome ou CHROME=...)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire((process.env.PW_DIR || process.cwd()) + '/');
const { chromium } = require('playwright-core');
const out = path.resolve(process.argv[2] || 'capturas');
const base = process.argv[3] || 'http://127.0.0.1:5199/';
fs.mkdirSync(out, { recursive: true });

// Prédio de teste: andares e salas injetados direto no estado (só para a captura).
const PREDIO = {
  floors: [
    [['lobby', 0], ['loja', 6], ['banca', 10]],
    [['apto', 0], ['apto', 2], ['apto', 4], ['kitinete', 6], ['kitinete', 7], ['apto', 8], ['kitinete', 10], ['kitinete', 11]],
    [['apto_grande', 0], ['familiar', 4], ['escritorio', 9]],
    [['central', 9]],
  ],
};
const HORAS = { vazio: 8.5, dia: 10.5, pre17: 16.75, t17: 17.1, tarde: 18, t19: 19.1, noite: 22, t6: 6.2, antes6: 5.8 };
const CENAS = process.env.CENAS ? process.env.CENAS.split(',') : ['vazio', 'dia', 'tarde', 'noite'];
const VIEWS = { cel: { width: 390, height: 844, dpr: 2 }, pc: { width: 1280, height: 720, dpr: 1 } };

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [vn, v] of Object.entries(VIEWS)) {
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.dpr });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  for (const cena of CENAS) {
    await page.addInitScript(() => localStorage.clear());
    await page.goto(base + '?speed=0.0001', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const hora = HORAS[cena] ?? Number(cena);
    await page.evaluate(({ predio, hora, vazio }) => {
      const J = window.__jogo, s = J.state;
      s.tutorial = { ...s.tutorial, done: true, step: 99 };
      if (!vazio) {
        s.floors = predio.floors.map((rs) => ({ rooms: rs.map(([type, x]) => ({ id: s.nextRoomId++, type, x, building: false, stock: 0, level: 1 })) }));
        s.money = 5000;
        // salas com estoque e uma em obra
        s.floors[1].rooms[0].stock = 20;
        s.floors[1].rooms[2].level = 2;
        s.floors[1].rooms[5].level = 5;
        s.floors[1].rooms[1].building = true;
        s.floors[1].rooms[1].level = 1;
      }
      s.time = ((hora - J.B.clock.startHour + 24) % 24) / 24 * J.B.clock.cycleSeconds;
      J.view.cam = 0;
    }, { predio: PREDIO, hora, vazio: cena === 'vazio' });
    await page.waitForTimeout(900);
    for (const el of ['#toast', '.mural', '#mural']) await page.evaluate((q) => { const e = document.querySelector(q); if (e) e.style.display = 'none'; }, el);
    await page.screenshot({ path: path.join(out, `${vn}-${cena}.png`) });
  }
  if (erros.length) console.log(vn, 'erros no console:', [...new Set(erros)].slice(0, 5));
  await ctx.close();
}
await browser.close();
console.log('ok ->', out);
