# Missões diárias, baú semanal e vistoria

As rotinas são a razão de abrir o jogo hoje, não a razão de ficar preso a ele. Os modelos estão em `dados/rotinas.exemplo.json`.

## Regras

- **3 diárias por dia**, uma de cada slot: Obra, Cuidado e Ciclo. Cada uma paga **1 gema**.
- **Virada às 04:00**, horário do aparelho. O que não foi feito some, sem punição e sem contagem regressiva em vermelho.
- **1 troca grátis por dia**: se uma diária não combina com o prédio no momento, o jogador a troca por outra.
- **Baú semanal de 4 gemas**: ao menos 1 diária concluída em 5 dos 7 dias, não precisam ser seguidos. Perder um dia não zera nada.
- **Cada diária cabe numa sessão curta** (meta de 4 min), porque o jogador casual tem 3 visitas de 6 min por dia na simulação da P5.
- **Sorteio por data**, sem repetir o modelo nos últimos 3 dias, e só entram modelos cujo pré-requisito o prédio já cumpre (por exemplo, a diária da Central só aparece depois da central).
- **Metas relativas à altura do prédio** (baixo, meio, topo), nunca um número fixo de dinheiro. A mesma diária "conclua 2 obras" vira 3 no meio do prédio.
- **Funciona com a janela fechada.** Obra concluída e coleta da central contam na hora em que o jogador volta.

## Modelos

| Slot | Diária | O que mede |
|---|---|---|
| Obra | Obras do dia | concluir 2 a 3 obras |
| Obra | Fila cheia | sair com a fila de obras cheia |
| Obra | Reforma do dia | subir 3 a 10 níveis |
| Obra | Mais uma estrela | subir 1 a 2 estrelas |
| Obra | Espaço bem usado | preencher 2 a 4 espaços vagos |
| Cuidado | Central sem fila | fim do dia com todas as moradias atendidas |
| Cuidado | Aluguel na mão | recolher 3 vezes (some quando houver central) |
| Cuidado | Gente satisfeita | fim do dia com satisfação acima de 85% a 90% |
| Cuidado | Aviso resolvido | resolver 1 a 2 alertas (elevador, luz, água) |
| Cuidado | Novos moradores | receber 2 a 6 moradores |
| Ciclo | Três turnos | coletar renda de dia, ao entardecer e à noite |
| Ciclo | Janelas acesas | ver 6 a 24 janelas acesas à noite |
| Ciclo | Rush tranquilo | passar pelo pico sem o elevador segurar a renda |
| Ciclo | Entardecer ao vivo | estar com o jogo aberto no entardecer |
| Ciclo | Equipe em casa | deixar a equipe de alguns andares morar no prédio |

## Vistoria aprovada

No simulador, o evento fiscal pagava 3 gemas de graça. Pela regra "gemas só de missão", ele vira a missão repetível **Vistoria aprovada**: se a satisfação estiver em 70% ou mais quando a fiscalização passar, o mural registra a aprovação e paga 3 gemas, **no máximo 2 vezes por semana**. Vistoria reprovada continua com a multa da P5.

## Orçamento e limites

Máximo de 31 gemas por semana (21 das diárias, 4 do baú, 6 da vistoria). Com 70% de aproveitamento, ~22 por semana. É pouco perto do catálogo de ralos (ver `gemas.md`), o que protege a economia de inflar.

Risco conhecido: a hora do aparelho pode ser mudada para repetir a diária. Na v1 sem servidor não há como impedir. Como o ganho é pequeno e opcional, aceitei o risco; se o jogo ganhar servidor, a virada passa a vir dele.
