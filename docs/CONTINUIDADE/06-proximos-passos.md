# 06. Próximos passos (ordenados)

Spec completa com arquivos e testes: [especificacao.md](especificacao.md). Documentos por pilar: [economia](../economia/README.md), [missões](../missoes/README.md), [UI](../ui/README.md), [arte](../arte/README.md), [áudio](../audio/README.md), [juice](../juice/README.md), [direção criativa](../direcao-criativa/README.md).

1. **Mesclar o #30** (integração) e depois o #29. *Aceite:* `main` contém ficha, elevador, teclado, persistência, gemas, subsolo e arte v2; `npm test` e `npm run build` verdes; `git log main` mostra os commits.
2. ~~**S3, tutorial sem bloqueio.**~~ **Feito (2026-12-10).** *Aceite:* os 84 arranjos de três apartamentos deixam rota até o terceiro andar; save já bloqueado (2/6/10) é realocado e o Lobby é instalado.
3. ~~**S1/S2, restante.**~~ **Feito em parte (2026-12-10):** IndexedDB com cache síncrono, quarentena, exportar/importar e aviso entre abas. Falta separar `simulatedThrough` de `savedAt` e `session.js` completo. IndexedDB com revisão, `session.js`, uma só rota para voltar à aba e reabrir. *Aceite:* aba B desatualizada não sobrescreve A; apartamento com obra de 6 s e 20 s offline guarda $ 2,80.
4. ~~**Limite de fila e missão do 1º elevador**~~ **Gemas por ID auditadas e cobertas por teste (2026-12-10).** Pendente: limite de fila. em `upgradeRoom` e elevador (S4 com I2). *Aceite:* mesma avaliação duas vezes gera um crédito por ID; elevador entregue offline paga 2 gemas uma vez.
5. **A1: aprovação da prancha** (apartamento, padaria, mercado, dia e noite) com o dono, **depois** A2 (variação por ID), A3 (desgaste e infraestrutura), A4 (render 4×2). *Aceite:* ver tabela de arte na spec; um PR regenera o atlas por vez.
6. **S6/S7 afinados e I5 (estrela).** *Aceite:* cobertura 5/6 com um gerador e seis salas; escritório com 50% de comida rende 75% no almoço; estrela exige nível 10 e cobertura ≥70%.
7. **Recalibrar economia** (tutorial t5-t8, gemas, Central) com o simulador em [economia/simulador](../economia/simulador/). *Aceite:* simulação de 30 dias nos três perfis (ativo, casual, offline) sem beco.
8. **S8, ligar fluxos em `main.js`.** *Aceite:* partida nova → tutorial → elevador → gema → subsolo → energia → reforma → fechar e reabrir mantém saldo, estrelas e fila. Testar também em subpasta e offline com cache do PWA.
9. **Polimento:** sons de moradores/estrelas/buffs, aviso de nova versão do PWA, teste em celular real, acessibilidade do canvas, ícone aprovado pelo dono.
