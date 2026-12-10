# 03. Estado atual

> **Foto de 2026-12-09, tirada do GitHub naquele momento. Está desatualizada assim que alguém fizer merge: confira em https://github.com/Jerezincoc/grande-predio/pulls e atualize este arquivo.**

## O que está na `main` (commit `d82021f`)
Esqueleto jogável em corte; grade de 12 espaços; Central de Cobrança e coleta manual; moradores com nível; mercado de 2 andares; economia v0.5; arte pixel base (#10); áudio procedural (#12); juice (#15); menu, offline e tutorial de 8 passos (#13/#14); Pages + PWA (#16); save robusto (#17); correções do tutorial (#18); escolha da vaga com prévia (#19); anéis de progresso (#21).

## Ordem de merge
1. **Mesclar o [#30](https://github.com/Jerezincoc/grande-predio/pull/30)** (`integracao/sistemas-interacao`, base `main`). É um PR único que reúne #20, #22, #23, #24, #25, #26, #27 e #28. Depois do merge, o dono fecha esses oito PRs (não mescle um por um).
2. **Mesclar este PR (#29)**, a documentação.

Depois do merge, confira que o conteúdo chegou à `main` (`git log main`) e atualize este arquivo.

## O que o #30 entrega
- **Persistência (#20):** data simulada, save confirmado, aba atrasada não sobrescreve, resumo de retorno.
- **Gemas (#22):** missões, ralos, fila com capacidade; o 1º elevador paga 2 gemas já no 2º andar.
- **Subsolo B1-B3 e recursos (#26):** energia, água, lixo, serviços, comida e satisfação, com cobertura e déficit.
- **Ficha e reforma (#23):** nível, reforma na fila, coleta explícita. **Elevador (#24)** como obra e gargalo visível.
- **Teclado, rodapé estreito e vaga do mural (#25).**
- **Arte v2 (#27):** variantes, adereços, fachada, rua e luz escalonada.
- **Simulador (#28):** sem `KeyError 'tot'` e com simulação curta no CI.
- **Ligações novas (S8 mínimo):** gemas no HUD e botão **Prédio** (`src/ui/predio.js`) com loja de gemas, missões, recursos, escavar B1-B3 e construir nos subsolos.

## Pendências
- S1/S2: IndexedDB com transação (hoje localStorage com revisão, aviso entre abas, quarentena e exportar/importar).
- S3: Lobby como obra estrutural e encaixe automático de saves bloqueados.
- Arte da cisterna e do lixo (A3); desgaste por idade e render 4×2 final (A4).
- Tocar no subsolo para selecionar a sala (hoje só pelo botão Prédio).
- I5: estrela (depende de S7, já no #30).
- Teste em celular real; acessibilidade do canvas. (Aviso de nova versão do PWA: feito.)
- **Aprovação da prancha de arte pelo dono** antes de propagar o tratamento às outras salas.
- Recalibrar economia (tutorial t5-t8, gemas, Central).
