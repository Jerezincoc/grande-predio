# Sistemas: save, gemas, subsolo e recursos (estado da integração)

Regras e decisões do motor (`src/core`). O resumo de cada PR está na descrição do PR de integração.

## Parâmetros dos recursos (decisão do usuário: os da especificação)
- **Energia:** sem ligação da cidade; gerador 5, bateria +10 à noite, cada sala produtiva pronta pede 1. Seis salas e um gerador dão 5/6. O bônus ×1,5 do subsolo ficou em `balance.basement.serviceMult: 1` (um número a mudar se o usuário quiser o bônus de volta).
- **Água e lixo:** cada instalação atende 12 moradores, sem moradores grátis (13 moradores com uma de cada: 12/13). Serviços (faz-tudo, lavanderia etc.) só pesam acima de 12 moradores.
- **Quando pesam:** energia, água e lixo só entram na conta depois de escavar o B1 (é ele que "libera" os recursos); antes disso não há penalidade e o início do jogo não é punido. Depois de escavar, sem gerador a produção cai até 50%.
- **Elevador:** até 20 cabines (`elevator.maxCabins`), porque as missões pedem até 20.
- **Missões:** as 221 do catálogo; as que dependem de sistemas inexistentes ficam inertes (`missionBoard().activeTotal`).

## Pendências declaradas
- **S1:** o save usa `localStorage` com revisão, releitura antes de gravar e aviso entre abas (`src/save-session.js`); saves ilegíveis vão para quarentena (`grande-predio:save-quarentena:*`) e o menu exporta/importa. Segue sem escrita atômica entre abas. Faltam a transação em IndexedDB e a separação entre `simulatedThrough` e `savedAt` (hoje `savedAt` já guarda a data simulada).
- **S3:** Lobby estrutural fora da grade e realocação gratuita de save já travado (hoje: o Lobby cai no 2º andar e o tutorial de um save travado é liberado).
- Rotinas (diárias, baú, vistoria), arte própria de cisterna e coleta de lixo, e selecionar o subsolo tocando no prédio (hoje pelo botão **Prédio**).
