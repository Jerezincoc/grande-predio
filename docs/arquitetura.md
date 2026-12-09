# Arquitetura (P2)

## Decisões
- **Vite + JavaScript (módulos ES) + Canvas 2D, sem Phaser.** O jogo é uma cena parada com rolagem vertical e UI em DOM; o sprite vem do nosso gerador em Canvas. Phaser traria ~1 MB e um modelo de cena que não usamos. Se surgir partícula, física ou tilemap pesado, Canvas ainda dá conta; reavaliar só então.
- **Lógica separada do desenho.** `src/core` não conhece DOM nem canvas: é testável com Vitest em Node. `src/render` e `src/ui` só leem o estado e chamam ações.
- **Balanceamento em arquivo de dados** (`src/data/balance.json`). A P5 troca os números ali; nenhum número de economia mora no código. Hoje os valores são provisórios.
- **Estado = JSON simples** (`core/state.js`), então salvar é `JSON.stringify` e o save tem `version` para migração (`core/save.js`).
- **Tempo de jogo (`state.time`) é a fonte de verdade** do ciclo dia/noite, das obras e da renda. Offline é a mesma simulação em passos de 10 s, com renda reduzida (`offline.incomeRate`) e teto de horas, ambos em `balance.json`.
- **Laço**: simulação em passo fixo de 0,25 s (acumulador) e desenho a cada quadro. `?speed=20` na URL acelera o jogo para testar. Ao voltar de aba escondida, o intervalo vira "tempo offline".
- **Escala inteira**: o canvas usa pixels do dispositivo (`devicePixelRatio`) e escala só inteira, como manda a direção criativa. Rolagem e toque são próprios (arrastar, roda do mouse); toque curto escolhe a vaga.
- **Sprites**: `src/render/sprites.js` carrega `tools/sprites/*.js` como texto e executa o gerador, mantendo uma só fonte da arte (o moodboard continua funcionando). Quando a P4 exportar PNG/spritesheet, só esse arquivo muda.

## Pastas
```
index.html          página e esqueleto do HUD
src/main.js         laço, save, entrada
src/core/           regras (puras): clock, econ, builders, actions, sim, offline, save, state
src/data/           balance.json (números da P5)
src/render/         building.js (corte), sprites.js (ponte para o gerador), palette.js
src/ui/             hud, sheet (menu de construção), input (arrastar/toque)
test/               Vitest (núcleo)
tools/sprites/      gerador de sprites (P4)
```

## O que já funciona
Térreo com grade de 12 espaços, salas de 2 a 8 espaços (`cells` em balance.json), construir andar (esqueleto) e salas (apartamento, padaria), fila de obras com pedreiros anônimos (a vaga em obra mostra a cena de obra), renda com ciclo dia/noite (loja rende menos à noite), save em `localStorage`, ganho offline, ajuste de céu/luz por fase.

## Coleta de renda
Sem Central de Cobrança, cada sala guarda a renda (`room.stock`, teto de `collect.capSeconds` de produção) e o jogador coleta tocando na sala (moeda âmbar sobre ela). Cada Central pronta atende `baseCapacity + perLevel × (nível−1)` pessoas (`people` de cada sala, em balance.json); as salas atendidas, das mais antigas para as mais novas, pagam direto no caixa. Passou da capacidade: constrói outra Central ou melhora o nível (instantâneo, só dinheiro). Salvamento versão 3 (migra a versão 2).

## Moradores
`core/residents.js`. Moradores = soma de `people` das moradias prontas (`housing: true`). Eles acumulam experiência com o tempo (1 por morador por segundo) e sobem de nível (`residents` em balance.json), o que dá bônus de renda. Cada sala pode ter `unlock: { residents, residentLevel }`; o menu de construção mostra o que falta e o jogo avisa quando algo é liberado. Save versão 4 (migra a 3).

## Salas de vários andares
Uma sala tem `cells` (largura) e `height` (andares, padrão 1) em balance.json; o mercado é 4 espaços × 2 andares. Ela é guardada no andar de baixo; o de cima precisa existir e estar livre nos mesmos espaços, e `grid.roomAt` enxerga a sala nos dois andares. A parte de cima é placeholder (repete o sprite, a P4 desenha a sala alta inteira).

## Lacunas conhecidas (viram PRs pequenos)
- Só existem arte de apartamento (noite) e padaria (dia): faltam escritório, lobby/térreo e variantes por fase (hoje a fase só escurece a cena por cima). Depende da P4.
- Sem contratar pedreiro, sem subsolo/energia, estrelas e reformas: aguardam a economia (P5).
- Fontes e UI são provisórias (P1). Sem som (P6).
- Grade: 12 espaços por andar (`cellsPerFloor`), decisão do usuário. A arte de sala é um sprite 64×40; para outras larguras `fitSprite` corta ou repete espelhado (placeholder). Lobby e área verde usam arte provisória. A P4 precisa de uma arte por tamanho.
- Saves antigos (versão 1, com 3 vagas) são descartados ao carregar.
