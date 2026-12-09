# Sistemas: save, gemas, subsolo e recursos (estado da integração)

Regras e decisões do motor (`src/core`). O resumo de cada PR está na descrição do PR de integração.

## Divergências conscientes da especificação
- **Energia:** a ligação da cidade dá 6 de oferta (simulador v0.5, `resources.json`) e o subsolo rende ×1,5 (`balance.basement.serviceMult`, regra do usuário). Por isso "seis salas e um gerador" dá 100%, não 5/6. Com `baseSupply: 0` e `serviceMult: 1` o motor dá exatamente 5/6 (teste em `test/revisao.test.js`). Decisão de produto pendente: manter a ligação da cidade e o ×1,5 ou usar os números da especificação.
- **Água e lixo:** os 12 primeiros moradores usam a rede da cidade (`freeResidents: 12`), para o início do jogo não ser punido. Com `freeResidents: 0` dá 12/13 com uma cisterna e uma coleta (também testado).
- **Elevador:** até 20 cabines (`elevator.maxCabins`), porque as missões pedem até 20.
- **Missões:** as 221 do catálogo; as que dependem de sistemas inexistentes ficam inertes (`missionBoard().activeTotal`).

## Pendências declaradas
- **S1:** o save usa `localStorage` com revisão e leitura de volta (não é atômico entre abas). Faltam a transação em IndexedDB, `session.js` e a separação entre `simulatedThrough` e `savedAt` (hoje `savedAt` já guarda a data simulada).
- **S3:** Lobby estrutural fora da grade e realocação gratuita de save já travado (hoje: o Lobby cai no 2º andar e o tutorial de um save travado é liberado).
- Rotinas (diárias, baú, vistoria), arte própria de cisterna e coleta de lixo, e selecionar o subsolo tocando no prédio (hoje pelo botão **Prédio**).
