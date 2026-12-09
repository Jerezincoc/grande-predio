# Gemas: orçamento e curva de recompensas

Regra do usuário: **gemas vêm de missões**. Este documento fecha quanto entra, por onde entra e o que a P5 precisa ter do outro lado (ralos). Os números saem de `dados/recompensas.json` e são conferidos por `ferramentas/validar.py`.

## Curva de recompensa

Cada missão cita um tier, não um número. Um tier mede esforço, não tempo de relógio.

| Tier | Gemas | Quando usar |
|---|---|---|
| R1 | 1 | um passo curto (uma sala nova, um patamar pequeno) |
| R2 | 2 | apresentar uma mecânica (primeiro elevador, primeiro depósito) |
| R3 | 3 | marco de andar ou de variedade (5º andar, 10 escritórios) |
| R4 | 5 | marco de dezena (10º, 15º, 25º andar) ou virada de sistema (2º subsolo) |
| R5 | 8 | marco de grande altura (20º e 30º andar), constelação de estrelas |
| R6 | 12 | Inauguração (andar 40) |

Missões de preenchimento (`ritmo`) pagam principalmente em **caixa** (minutos de renda) e uma gema a cada três. A pergunta do jogador "ainda ganho alguma coisa?" fica respondida sem inflar o orçamento.

## Orçamento

Missões únicas (feitas uma vez, até a primeira Inauguração):

| Trilha | Missões | Gemas |
|---|---|---|
| Tutorial | 8 | 3 |
| Obras (principal) | 85 | 163 |
| Reforma (níveis e estrelas) | 25 | 17 |
| Casa de máquinas | 5 | 14 |
| Comércio | 5 | 15 |
| Gente (moradia e satisfação) | 4 | 12 |
| Energia | 3 | 7 |
| Renda e lucro | 52 | 13 |
| Central de Cobrança | 7 | 19 |
| Moradores | 8 | 22 |
| Espaços e salas de tamanhos diferentes | 9 | 27 |
| Ciclo dia e noite | 6 | 15 |
| Achados | 4 | 4 |
| **Total** | **221** | **331** |

93 dessas gemas (38 missões) dependem das regras novas, que ainda não existem no simulador. As outras 238 foram medidas.

Renováveis, no máximo: 3 diárias de 1 gema por dia, baú semanal de 4 e até 2 vistorias de 3 gemas por semana, ou **31 gemas por semana** (4,4 por dia). Em 30 dias, um jogador perfeito soma ~135.

## Quando as gemas chegam (medido no simulador)

| Jogo ativo acumulado | Jogador ativo | Casual |
|---|---|---|
| 30 min | 39 | 76 |
| 60 min | 82 | 141 |
| 120 min | 123 | 195 |
| 600 min | 200 | 232 |

O casual chega antes aos mesmos minutos porque, no simulador, cada minuto de uma sessão curta rende mais. No relógio, o casual completa 175 gemas em 3 dias e ~230 em 14 dias. Quem só entra offline (1 visita de 4 min por dia) soma 70 gemas em 7 dias e 183 em 30.

## O ganho por andar do simulador sai

O `sim.py` dá 2 gemas por andar novo e 5 a cada 5 andares (120 até o andar 40) e 3 gemas por evento fiscal aprovado. No simulador ativo isso somava 486 gemas em 30 dias, a maior parte vinda dos eventos. Pelo princípio acima:

- as 120 gemas de andar viram as missões de marco de andar (já contadas na tabela);
- o evento fiscal vira a **Vistoria aprovada**, no máximo 2 pagas por semana.

## O que a P5 precisa do outro lado: ralos

Achado importante: com a economia v0.3, o jogador ativo chega a 6 pedreiros por alojamento em ~36 min de jogo e o casual em ~24 min. O ralo "pedreiro por gema" (40, 90 e 180) deixa de fazer diferença, e o orçamento de ~330 gemas não tem onde gastar. Sugestões, em ordem de preferência (a P5 decide):

| Ralo | Preço sugerido | Efeito |
|---|---|---|
| Acelerar obra | 1 gema por 10 min restantes (como já está) | pressa |
| Detalhes de ambiente | 5 a 30 gemas, ~30 itens | só visual: placa, planta, gato, azulejo (combina com o tom e não vira vantagem) |
| Vaga extra na fila | 25 (até 2) | +1 obra enfileirada, ajuda quem entra pouco |
| Depósito de ausência | 30 (até 2) | +2 h no teto offline |
| Pedreiro por gema | manter 40, 90, 180 | só vale se o teto de pedreiros subir ou o alojamento ficar caro |

Com os detalhes de ambiente, o catálogo soma mais gemas do que o primeiro mês entrega: é de propósito, vira meta de longo prazo e não obriga ninguém.

## Depois da Inauguração

Reinaugurar paga **20, 12, 8 e 5 gemas** nas quatro primeiras vezes e 5 nas seguintes, para não inflar. As rotinas continuam. Sugestão: as gemas persistem entre reinaugurações, os pedreiros comprados com gema não.

## Critérios (pilar P3) e resultado

| Critério | Meta | Medido |
|---|---|---|
| Primeira missão | menos de 30 s | 10 s |
| Muro nas 2 primeiras horas de jogo | no máximo 10 min | ativo 9 min, casual 6 min |
| Muro entre 120 e 600 min | no máximo 30 min | ativo 22 min, casual 13 min |
| Gemas obrigatórias | nenhuma | nenhuma missão de sistema depende de gema |

Limites do método: o jogador-robô da P5 joga sem errar e só mede retorno financeiro. O resultado vale como piso de ritmo, não como promessa; a rodada com amigos corrige isso.
