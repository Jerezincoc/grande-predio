# 02. Arquitetura

Leitura base: [../arquitetura.md](../arquitetura.md). Resumo e contratos:

**Stack:** Vite + JavaScript ESM + Canvas 2D (sem Phaser). Testes com Vitest. Node 22 no CI.

## Mapa de pastas
```
index.html            esqueleto do HUD
src/main.js           laço, save, entrada (200 linhas; "dono" é a tarefa S8)
src/events.js         diffState emite eventos (phase, roomDone, floorDone, buildStart, collect)
src/core/             regras PURAS, sem DOM: clock, econ, builders, actions, sim, offline, away,
                      save, storage, sanitize, state, grid, residents, tutorial, preview, prefs, format
src/data/balance.json todos os números de economia
src/render/           building (corte), sprites (carrega atlas), palette, selection
src/ui/               hud, sheet (ficha/menu de construção), input, selection, menu, mural
src/audio/            WebAudio procedural (score, instruments, music, sfx, engine, wire)
src/fx/               partículas, tremida, onda de cor, fonte 3x5 (juice)
tools/sprites/        gerador de pixel art (build.mjs, engine.js, scenes.js, salas/*.js, icones.mjs)
public/sprites/       atlas.json/atlas.js GERADOS por `npm run sprites`
public/, pwa/         manifest, ícones, service worker (pwa/sw.js; o plugin em vite.config.js o gera)
test/                 Vitest do núcleo, tutorial, UX, áudio, economia
docs/                 documentação por pilar (ver 06-proximos-passos)
```

## Contratos entre camadas
- `core` → nada. Recebe estado e `balance`, devolve estado/resultado. Sem `window`, sem `document`.
- `render` e `ui` só **leem** o estado e chamam **ações** (`core/actions.js`).
- `audio` e `fx` escutam `events.js`; nunca alteram o estado do jogo.
- Sprites: `render/sprites.js` consome o atlas gerado. Dimensões e escala inteira são contratos; a arte não muda o layout.
- Teste em navegador expõe `window.__jogo` (state, B, view, canvas).

## Estado, save e migrações
- Estado = JSON simples (`core/state.js`). `state.time` (tempo de jogo) é a fonte de verdade do dia/noite, obras e renda.
- Save em `localStorage` com `version`; migrações encadeadas em `core/save.js` (hoje até **v5**, tutorial). Versão desconhecida recomeça do zero. Saves v1 (3 vagas) são descartados.
- `core/sanitize.js` valida save adulterado; `core/storage.js` cai para memória se o storage estiver bloqueado; há backup `grande-predio:save-backup`.
- Offline: mesma simulação em passos de 10 s, renda reduzida (`offline.incomeRate`) e teto de horas, ambos em `balance.json`. A spec S1/S2 prevê relógio `simulatedThrough/savedAt/revision` e IndexedDB (ainda não na `main`; ver 03).

## balance.json
Único lugar de números: salas (`cells`, `height`, `people`, `unlock`), `collect`, `residents`, `offline`, `levels` (reforma 1-10, nas branches de ficha), `elevator`. Documento da economia: [economia/README.md](../economia/README.md); simulador Python em [economia/simulador](../economia/simulador/) (valida números antes de mexer no JSON).
