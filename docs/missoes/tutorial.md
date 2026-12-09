# Tutorial guiado: da primeira obra ao 3º andar

Meta do pilar: a primeira missão em menos de 30 segundos e uma pessoa nova fazendo a primeira obra sem ajuda. O tutorial são as 8 primeiras missões (`t1` a `t8` em `dados/missoes.exemplo.json`). Ele ensina por fazer, em cerca de 6 minutos, e termina no 3º andar.

## Passo a passo

| # | Missão | O jogador faz | Ensina | Pronto em (simulado) |
|---|---|---|---|---|
| t1 | Primeira moradia | toca no vazio do térreo e escolhe apartamento | construir, tempo de obra, o pedreiro anônimo trabalhando | ~10 s |
| t2 | Aluguel na mão | toca nas moedas que aparecem na moradia | sem Central de Cobrança, a coleta é manual | ~25 s |
| t3 | Primeira chegada | assiste ao primeiro morador entrar | toda moradia traz gente | ~30 s |
| t4 | Fila de obras | enfileira até 3 salas | a fila anda sozinha, até com o jogo fechado | ~1,4 min |
| t5 | Central de Cobrança | constrói a central | coleta automática, capacidade e níveis | ~2 min |
| t6 | Primeira loja | constrói uma loja | morador e comércio se alimentam | ~2 min |
| t7 | Para cima | constrói o 2º andar | andar novo e custo de laje | ~2 min |
| t8 | Terceiro andar | constrói o 3º andar | o ciclo completo; dá a primeira janela de noite no horizonte | ~5 a 6 min |

Os tempos de t1, t4, t6, t7 e t8 vêm do simulador (4 vagas por andar); os de t2, t3 e t5 são estimativas porque coleta manual, moradores e central ainda não existem lá. Recalibrar quando a P5 entregar.

Gemas do tutorial: 1 em t4 e 1 em t5 e 1 em t8, total 3, para o jogador ver a gema logo no começo e entender que ela vem de missão.

## Regras de condução

1. **Uma coisa por vez.** Uma só missão visível, com um objeto destacado (contorno pulsando no vazio, no botão, nas moedas). Texto de até 9 palavras, no mural do hall.
2. **Menu que cresce.** No passo 1 o menu de construção só mostra apartamento. Cada passo libera um item. Isso evita o "o que eu aperto?".
3. **Garantia de custo.** Se a missão atual exige uma compra e o dinheiro não chega, o tutorial completa a diferença (nunca mais que o custo). Ninguém espera mais de 10 s no tutorial.
4. **Sem bloqueio.** Nenhum pop-up cobre a tela. O jogador pode tocar em outra coisa, construir diferente, ou ignorar. A missão espera. Há botão "pular tutorial" nas configurações e, depois dele, as missões seguem normais.
5. **Sem personagem falando.** A instrução vem do mural, em frase curta. Os operários ficam anônimos e mudos.
6. **Observável por quem não lê.** Destaque visual e movimento bastam: o vazio pulsa, a obra mostra o relógio, as moedas saltam.
7. **Fim com respiro.** Ao concluir t8, o hall ganha a primeira placa (detalhe `placa_hall_1`) e o mural abre a trilha principal e um canto opcional. Nenhuma tela de "parabéns" cobre o jogo.

## O primeiro encontro com o dia e a noite

O ciclo de 24 min do jogo leva ~11 min até o primeiro entardecer, depois do tutorial. A primeira missão do canto Ciclo (`n01`, "Primeira noite") mostra as janelas acendendo uma por uma. Não bloqueia nada.

## Como medir (para a P7)

- Tempo até t1 concluído (meta: abaixo de 30 s).
- Quantas pessoas chegam ao t8 sem tocar em "pular".
- Quantas tocam na moeda (t2) antes de a central existir.
- Quantas constroem a central antes de pedir ajuda.
- Rodada com 2 a 3 amigos, sem explicar nada.
