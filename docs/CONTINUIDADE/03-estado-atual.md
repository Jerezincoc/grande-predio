# 03. Estado atual

> **Foto de 2026-12-09, tirada da lista de PRs do GitHub naquele momento. Está desatualizada assim que alguém fizer merge: confira em https://github.com/Jerezincoc/grande-predio/pulls e atualize este arquivo.**

## O que está na `main` (commit `d82021f`)
Esqueleto jogável em corte; grade de 12 espaços; Central de Cobrança e coleta manual; moradores com nível; mercado de 2 andares; economia v0.5 (17 salas em `balance.json`, estoque por sala); arte pixel de todas as salas, obras e pedreiros anônimos (PR #10); áudio procedural com mudo (#12); feedbacks visuais/juice (#15); menu, salvar/apagar, volta do offline, motivo de recusa e tutorial guiado de 8 passos (#13/#14); publicação no GitHub Pages + PWA (#16); save robusto (#17); correções de progressão do tutorial (#18); escolha da vaga com prévia e confirmação (#19). Docs de UI (#3, #5) e de missões (#6).

## PRs abertos (empilhados, ordem de merge recomendada)

| # | Branch (base) | Conteúdo | Spec |
|---|---|---|---|
| 23 | `feat/ficha-da-sala` (main) | Ficha da sala, nível 1-10, reforma na fila, coleta explícita; **inclui os anéis do #21** (o #21 foi mesclado na branch do #19, não na `main`) | I2, I3 |
| 24 | `feat/elevador` (#23) | Elevador como obra e gargalo visível (`src/core/elevator.js`) | I4 |
| 25 | `fix/teclado-e-rodape` (#24) | Teclado no prédio, rodapé ≤400 px, vaga do mural, movimento reduzido | I1 |
| 22 | `feat/gemas` (`fix/persistencia`) | **Carrega o #20** (persistência robusta, relógio offline, abas, resumo de retorno, que **não está na `main`**) e o motor de gemas por missões | S1/S2 parcial, S4 |
| 26 | `feat/subsolo` (#22) | Subsolo, energia, água, lixo, serviços e comida | S5, S6, S7 |

Ordem sugerida: **#23 → #24 → #25** e, em paralelo, **#22 → #26**. Depois de cada merge, mude a base do próximo PR para `main` (`gh api -X PATCH repos/Jerezincoc/grande-predio/pulls/N -f base=main`) e resolva conflitos. Conflitos esperados: `src/main.js`, `src/ui/sheet.js`, `src/core/save.js`, `src/data/balance.json`. Rode `npm test` e `npm run build` depois de cada um.

## Pendências por pilar
- **Interação (I1-I5):** I1-I4 feitas nos PRs acima. Falta I5 (estrela, depende de S7), limite de fila do #22 em `upgradeRoom` e elevador, e missão de 1º elevador (#22). Capturas em `/mnt/project-files/p-interacao/` (só no ambiente do Claude; peça ao dono se precisar).
- **Sistemas:** S1/S2 (IndexedDB, `simulatedThrough/savedAt/revision`, `session.js`) parciais via #20. S3 (tutorial sem bloqueio, encaixe automático e Lobby estrutural) não feito. S4 no #22. S5-S7 no #26. S8 (ligar tudo em `main.js`) por último.
- **Arte (A1-A4):** arte base pronta (#10). Prancha de referência de dia/noite (A1: apartamento, padaria, mercado) foi feita (branch `feat/arte-v2`, sem PR aberto na foto) e **ainda precisa de aprovação do dono antes de propagar**. A2-A4 (variação por ID, desgaste, render final 4×2) não começaram.
- **Economia:** v0.5 em `balance.json`. Falta recalibrar tutorial t5-t8 e gemas (Central de $300 pede 5 moradores).
- **Missões:** doc e dados prontos em [../missoes](../missoes/README.md); motor no #22.
- **Áudio/juice:** pronto; faltam sons de moradores/estrelas/buffs, zumbido do gerador e escuta humana.
- **Publicação:** Pages e PWA prontos; o dono precisa ativar Settings > Pages > Source = GitHub Actions. Falta teste em celular real e aviso de "nova versão" do service worker.
- **UX:** abertos: leitor de tela no canvas, fonte da UI v1, HUD de moradores sem explicação, câmera com muito céu no início, política de zoom no resize.
