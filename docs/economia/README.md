# Economia v0.5 do Grande Prédio (P5)

*v0.4 refeita com a pesquisa do gênero e v0.5 corrigindo os problemas abertos dela. 09/12/2026. Onde a seção diz "v0.4" o número foi medido antes da correção; a seção 0 traz o que vale agora. Todo número está marcado: **FONTE** (lido numa fonte), **PROJETO** (decisão do usuário ou de outro pilar), **HERDADO** (inventado na v0.2/v0.3 e mantido) ou **INVENTADO** (inventado agora). Arquivos: `docs/economia/simulador/sim_v04.py`, `docs/economia/planilha_economia_v05.xlsx`.*

## 0. v0.5: o que mudou e o que ficou resolvido

Mudanças (todas no simulador `sim_v04.py` com os parâmetros novos e em `balance.json`):

| Problema da v0.4 | Mudança | Resultado medido (robô, ativo salvo quando dito) |
|---|---|---|
| Prestígio não acelerava (rodadas de 9 d, +15% a +28%) | A Reinauguração **mantém 60% do nível dos moradores**; selos = 25·√(renda ÷ 1e9), +4% por selo; pedreiros comprados com gema são recomprados | dur 14.5d, vida 1.3e+09, selos 28, ganho 112%; dur 8.5d, vida 1.4e+09, selos 57, ganho 55%; dur 6.0d, vida 1.6e+09, selos 88, ganho 38%; dur 5.2d, vida 1.4e+09, selos 118, ganho 27%; dur 4.4d, vida 1.8e+09, selos 151, ganho 23%; dur 3.7d, vida 2e+09, selos 186, ganho 20%. Tempo até o andar 40 por rodada: 13.5d, 7.5d, 5.0d, 4.2d, 3.4d, 2.7d, não chegou; até o andar 10: 3.3h, 11.1h, 97min, 95min, 96min, 9.7h, 98min |
| Escritório com 54% da renda | Renda base 3,0 → 2,4 e no máximo 1 por andar acima do 25º | renda por classe aos 10 d: apto 39%, comércio 31%, escritório 30% |
| Serviços: sem eles a renda caía 66% | Dependência mais branda (★2 a ★5 de moradia exigem 1, 2, 4 e 6 categorias; cobertura mínima 70%) | sem serviços: renda 1828/s contra 1894/s (variação de −3%), **nenhuma ★5** e 20% menos salas; os serviços viraram escolha de luxo, não de sobrevivência |
| Energia e baterias nunca apertavam | Gerador 8 → 5 de energia; baterias entram quando a noite fica descoberta | baterias construídas: ainda 0 no ativo base (9 geradores de subsolo bastam); em compensação o robô sem serviços constrói 4 baterias e menos geradores |

**Prestígio agora passa no teste do GDC** (a rodada seguinte é mais rápida): o andar 40 cai de 13,5 d para 7,5, 5,0, 4,2, 3,4 e 2,7 dias nas rodadas seguintes. O ganho por reinauguração é +112%, +55%, +38%, +27% e +23%: a partir da 3ª ele fica abaixo de +50%, o que pede a segunda camada de prestígio sugerida pela pesquisa (não implementada). A rodada 6 mostra um andar 10 em 9,7 h contra 97 min nas vizinhas, ruído do robô.

Efeito colateral importante: o ritmo ficou **mais lento**, provavelmente porque o escritório rendia mais e o gerador era folgado (não isolei qual dos dois pesa mais). Ativo chega ao andar 40 em 13.5d (v0.4: 9,0 d), casual em 21.4d (v0.4: 19 d), e quem só entra offline chega ao andar 30 em 30 dias (v0.4: 31). Se isso for lento demais, a alavanca é o expoente do esqueleto (na calibração da v0.4, 1,44 cortou o tempo pela metade; ver seção 4).

Itens da seção 8 conferidos: (1) dependência: agora tem peso mensurável, mas o robô continua construindo os serviços, então não há "espera por dependência"; (2) escritório: resolvido; (3) baterias: ver tabela; mercado continua com 1 a 2 por prédio (o robô prefere padaria, que atende 14 clientes por 210 contra 36 por 520); (4) o robô segue como piso de ritmo, não promessa; (5) a divergência da Central (sim cobre moradores, jogo cobre salas) segue aberta para a P2; (6) **validado no navegador:** PR #11 em viewport de celular 390×844 carrega sem erros, o menu lista as 11 salas jogáveis com a trava de moradores correta e esconde as de serviço e subsolo; um rótulo longo ("Apartamento grande (4×2)") quebra o preço em duas linhas.

## 1. Resumo (v0.4)

1. **A v0.4 troca a v0.3 de "muitas salas utilitárias" por "poucas regras com motivo".** Saem água, lixo, comida, oficina, depósito, alojamento, descanso, solar e cobertura (nenhum tem arte nem foi pedido). Entram exatamente as 17 salas que a P4 desenhou: kitinete, apto, casa família, apto grande 4×2, banca, padaria, mercado 4×2, escritório, Central, lobby, área verde, gerador, baterias, faz-tudo, lavanderia, segurança e creche.
2. **Cinco regras novas vieram direto da pesquisa** (seção 2): dependências de variedade (Highrise), demanda por categoria (Tiny Tower), almoço por horário (Highrise), combos de vizinhança (Kairosoft) e Central como relógio de estoque (Tiny Tower). O prestígio passou de raiz cúbica para raiz quadrada (AdCap).
3. **Ritmo medido (robô, 30 dias):** o jogador ativo chega ao andar 40 em 9.0d, o casual em 19.0d, e quem só entra uma vez por dia (4 min) chega ao andar 31 em 30 dias. A primeira compra sai em 0 s e a primeira Central em 3 min (meta de jogos pequenos: 60 s e 3 min, opinião de um autor).
4. **Sem serviços o prédio não vira luxo:** quando o robô é proibido de construir serviços a renda cai 66% e nenhuma sala chega a ★5. A dependência morde, mas o robô sempre acaba cobrindo (limite do método, seção 8).
5. **O que ainda está torto:** o escritório continua com cerca de 54% da renda ao fim da rodada (a v0.3 tinha o apartamento dominando; trocamos um dominador por outro, mais fraco). Baterias e energia nunca apertam. Mercado quase não é escolhido. **O prestígio não acelera as rodadas** (seção 4): é o item mais importante a corrigir. Nada disso é novo para quem leu a seção de riscos da v0.3: está repetido de propósito.
6. **Gemas:** as entradas (331 únicas + até 31 por semana) acabam 100% gastas nos ralos simulados (420 gastas no ativo, 7 sobrando), então a economia não infla. Faltavam ralos: propomos 9 compras que somam 670 gemas (seção 6).
7. **PR:** `balance.json` ganha as 17 entradas de sala (cada uma com a arte da P4), estoque por sala (relógio), Central 20+12 por nível e um bloco `v04` com as regras que o código ainda não tem. Salas de serviço e subsolo ficam com `wip:true` (dados prontos, escondidas do menu até a mecânica existir). Testes 35/35.

## 2. O que a pesquisa mudou, regra por regra

Cada linha liga uma coisa que o relatório de gênero **leu** a uma regra do simulador. Quando a fonte deu só a forma e não o número, o número é nosso e está marcado como inventado na seção 7.

| # | O que a pesquisa leu (fonte) | Regra da v0.4 | O que ela resolve |
|---|---|---|---|
| 1 | Highrise: luxo exige variedade de lojas e restaurantes; serviço custa mais do que rende (guias de Steam e fórum) | **Dependências.** Estrela ★2 a ★5 de moradia exige 1, 3, 5 e 7 categorias diferentes atendidas; escritório exige 1 a 4. Serviço (faz-tudo, lavanderia, segurança, creche) não rende nada, atende X pessoas e custa 1,2% da renda por unidade instalada | "Serviços sempre cobertos" e "apartamento domina" da v0.3 |
| 2 | Tiny Tower: a demanda cai quando se empilha andares do mesmo tipo; proporção sugerida 3 comerciais para 2 residenciais (guia da v1.5) | **Demanda por categoria.** O comércio vende conforme moradores e funcionários presentes; banca, padaria e mercado dividem a demanda (25/40/35%) | Comércio que se empilha sem pensar |
| 3 | Highrise: refeições por horário; escritório exige almoço | **Almoço.** Escritório rende de 50% a 100% conforme a oferta de comida (banca, padaria, mercado) para os funcionários. Comércio só abre de dia (regra do usuário) | Ciclo dia/noite com função, sem sistema novo |
| 4 | Kairosoft: combos de vizinhança (padaria + planta + café = café da manhã; raio de 2 casas) | **7 combos por andar**, com nomes engraçados (tabela abaixo) | Dá motivo para escolher o vizinho de cada sala |
| 5 | Tiny Tower: estoque como relógio (12 moedas/min por item; loja cara = estoque grande); Pecorella: teto de offline fixo é erro | **Central = relógio.** Sem Central, cada sala guarda uma reserva (moradia 15 min, banca 15, escritório 20, padaria 30, mercado 60) e para; o jogador toca para coletar. Com Central, coleta automática até a capacidade (20 pessoas + 12 por nível, 10 níveis). O teto offline é 8 h, mais 2 h por "Depósito de ausência" comprado com gema | Dá um papel a quem joga pouco (sala de reserva longa) e a quem joga muito |
| 6 | AdCap: prestígio √; GDC: reiniciar a +50% a +200%; Cookie Clicker ∛ exige 8x | **Reinauguração por raiz quadrada:** selos = piso(12·√(renda da rodada ÷ 1e9)), +2% de renda por selo; o jogo avisa quando o ganho passa de +50% | v0.3 (∛) era lenta demais nas rodadas de 4 a 8 dias |
| 7 | Tiny Tower: custo de andar ≈ 150·n², tempo linear | Testamos a alternativa polinomial contra o esqueleto 70·1,50^(andar−2) (seção 4) | Pergunta aberta da v0.3 |
| 8 | Idle Idol: pequeno desvio de coeficiente vira abismo; "gráfico equilibrado não é jogo equilibrado" | Nenhum número da v0.4 é promessa; o robô só mede retorno financeiro | Honestidade sobre o método |

**Combos de vizinhança** (todos por andar; percentuais inventados):

| Combo | Bônus | Regra |
|---|---|---|
| Café da manhã | +15% no comércio do andar | padaria + banca no mesmo andar |
| Vila | +10% na moradia do andar | 2 tipos de moradia pequena (kitinete, apto, família) |
| Hora do almoço | +20% escritório, +10% comércio | escritório + padaria no mesmo andar ou no vizinho |
| Lar completo | +12% na moradia | moradia + lavanderia + faz-tudo |
| Guarita | +10% no escritório | escritório + segurança |
| Crechinha | +20% na moradia | casa família + creche |
| Pátio | +8% na moradia | 2 moradias + área verde no andar ou vizinho |

## 3. Catálogo (tamanhos da arte da P4 e do pedido do usuário)

12 espaços por andar. "Libera" = moradores e nível dos moradores necessários. Custo é o da 1ª unidade no 1º andar; sobe com `taxa^n` e 1,10 por andar.

| Sala | Esp. | Custo × taxa | Renda /s | Libera | Observação |
|---|---|---|---|---|---|
| Kitinete | 1 | 14 × 1,05 | 0,19 | 0 / 1 | 1 morador |
| Apartamento | 2 | 27 × 1,053 | 0,40 | 0 / 1 | 2 moradores |
| Casa família | 5 | 95 × 1,09 | 1,30 | 15 / 3 | 6 moradores |
| Apto grande | 4×2 andares | 230 × 1,10 | 2,30 | 40 / 4 | 10 moradores |
| Banca | 2 | 107 × 1,06 | 1,00 | 4 / 1 | atende 6 clientes, 1 funcionário |
| Padaria | 4 | 210 × 1,09 | 2,10 | 10 / 2 | atende 14, 2 funcionários |
| Mercado | 4×2 andares | 520 × 1,12 | 5,00 | 25 / 3 | atende 36, 4 funcionários |
| Escritório | 3 | 700 × 1,10 | 3,00 | 20 / 2 | 5 funcionários; no máximo 2 por andar |
| Central de Cobrança | 3 | 300 × 1,60 | — | 5 / 1 | 20 pessoas + 12 por nível |
| Lobby | 6 | 500 × 2,0 | — | 10 / 2 | só térreo, 1 só |
| Área verde | 3 | 180 × 1,30 | — | 12 / 2 | satisfação e bônus de moradia vizinha |
| Faz-tudo | 2 | 150 × 1,30 | — | 12 / 2 | atende 20 |
| Lavanderia | 2 | 190 × 1,30 | — | 18 / 3 | atende 25 |
| Segurança | 3 | 320 × 1,35 | — | 30 / 4 | atende 40 |
| Creche | 4 | 420 × 1,40 | — | 40 / 5 | atende 30 |
| Gerador (subsolo) | 4 | 233 × 1,27 | — | 0 / 1 | 8 de energia ×1,5 no subsolo |
| Baterias (subsolo) | 3 | 330 × 1,35 | — | 25 / 3 | 10 de energia só à noite ×1,5 |

Elevador deixa de ser sala (não há arte dele em sala): é infraestrutura sem espaço, 14 + 12 de capacidade por elevador, custo 267 × 1,30^n (herdado da v0.3).


## 4. Resultados do simulador

Robô que joga sem errar e só olha retorno financeiro. Valem como piso de ritmo, não como promessa (limites na seção 8). Semente fixa; variantes de 10 dias têm ruído grande (a mesma regra mudando o caminho do robô muda a renda em até 50%), então compare marcos e proporções, não a última casa.

**Marcos por perfil (tempo de relógio até chegar ao andar):**

| Perfil | andar 3 | andar 5 | andar 10 | andar 20 | andar 30 | andar 40 | andar ao fim de 30 d |
|---|---|---|---|---|---|---|---|
| Ativo (10 sessões de 12 min por dia) | 8min | 100min | 3.3h | 9.8h | 27.2h | 9.0d | 40 |
| Casual (3 sessões de 6 min) | 5.3h | 5.4h | 24.1h | 3.0d | 5.4d | 19.0d | 40 |
| Só offline (1 visita de 4 min) | 24.0h | 2.0d | 5.0d | 13.0d | 25.0d | não chegou | 31 |

Ao fim dos 30 dias (ativo): 177 moradores, 3 Centrais cobrindo 100%, renda média 3646/s. Moradores chegam ao nível 5 em cerca de 90 min, ao 8 em 29 h e ao 10 em 9,8 dias (ativo).

**Quem rende (ativo, andar 40, rodada de 10 dias):** apartamentos 34%, comércio 12%, escritório 54%. O comércio é pouco porque a demanda sempre é menor que a capacidade (demanda 279 clientes × capacidade 1.103), efeito esperado do modelo de demanda.

**Variantes de 10 dias, ativo (calibração anterior: escritório 4,2 e comércio ×1; valem para comparar entre si):**

| Variante | Resultado |
|---|---|
| base | andar 40 em 8.6d, renda 6393/s |
| esqueleto 1,44 por andar (valor provisório do protótipo) | andar 40 em 4.1d |
| esqueleto 1,35 | andar 40 em 32.1h |
| esqueleto polinomial 150·n² (Tiny Tower) | andar 40 em 30.5h, mas andar 3 só em 98min (o andar 2 já custa 600) |
| sem dependências de variedade | **idêntico à base**: o robô já cobria tudo (ver seção 8) |
| sem demanda por categoria | renda 3746/s contra 6393: sem demanda o robô empilha comércio e a renda cai |
| sem combos | renda 4904/s, andar 30 só em 32.0h (contra 25,7 h) |
| sem serviços | andar 39 em 10 dias, renda 2174/s, 0 salas ★5, 97 salas, variedade 4; **nenhuma ★5** |
| manutenção de serviço 4% (em vez de 1,2%) | andar 39, andar 30 em 35.3h |
| escritório 3,0 | escritório 43% da renda, apto 46% |
| escritório 2,6 | escritório 25%, apto 70% (apartamento domina) |

**Leitura do esqueleto:** o expoente é a alavanca mais forte do ritmo. Passar de 1,50 para 1,44 corta o tempo até o andar 40 de 8,6 para 4,1 dias; 1,35 leva a 32 horas. **Recomendo manter 1,50** enquanto o primeiro Reinaugurar for a meta de 9 dias; baixe para 1,44 se o usuário quiser prédio completo em menos de uma semana. É a escolha mais importante em aberto e é do usuário.

**Prestígio (Reinauguração, raiz quadrada, 45 dias, ativo):** dur 10.0d, vida 1.5e+09, selos 14, ganho 28%; dur 10.0d, vida 1.6e+09, selos 29, ganho 23%; dur 9.3d, vida 1.7e+09, selos 44, ganho 19%; dur 9.0d, vida 1.6e+09, selos 58, ganho 15%

- rodada 1: andares {3: '8min', 5: '100min', 10: '3.3h', 15: '6.6h', 20: '9.8h', 30: '27.2h', 40: '9.0d'}
- rodada 2: andares {3: '6min', 5: '94min', 10: '3.2h', 15: '4.8h', 20: '8.0h', 30: '28.8h', 40: '9.0d'}
- rodada 3: andares {3: '5min', 5: '95min', 10: '3.3h', 15: '6.5h', 20: '12.8h', 30: '2.1d', 40: '8.3d'}
- rodada 4: andares {3: '4min', 5: '10min', 10: '3.3h', 15: '6.5h', 20: '20.9h', 30: '2.0d', 40: '8.0d'}
- rodada 5: andares {3: '4min', 5: '93min', 10: '3.2h', 15: '6.5h', 20: '20.9h', 30: '2.1d'}

**Leitura honesta: o prestígio ainda falha no teste do GDC ("a próxima rodada tem que parecer mais rápida").** Cada Reinauguração dá só +28%, +23%, +19% e +15% de renda (regra recomendada: aviso a partir de +50%), e o andar 40 continua levando de 8 a 9 dias em todas as rodadas. A causa provável é que o tempo até o andar 40 não é limitado por dinheiro, e sim pelo relógio dos moradores (nível 10 só em 9,8 dias, e as estrelas exigem nível 8 ou mais): ele reinicia junto com o prédio. Não testei a correção. Opções, em ordem de preferência: (a) a Reinauguração mantém parte do nível dos moradores (por exemplo, metade); (b) subir a constante de 12 para 25 e o bônus por selo para 4%; (c) segunda camada de prestígio, como a pesquisa sugere para ciclos lentos. Defeito do robô nesta rodada: os pedreiros comprados com gema não foram recomprados depois da 1ª Reinauguração (as gemas ficaram paradas, 1.101 no fim), então as rodadas 2 em diante rodaram com 1 pedreiro; que mesmo assim a duração não piorou reforça que dinheiro e obra não são o gargalo.

## 5. Central de Cobrança e relógio de estoque

- **Sem Central:** cada sala guarda uma reserva e para (moradia e banca 15 min, escritório 20, padaria 30, mercado 60). O jogador toca na sala para recolher; online o robô recolhe 90% do que sobrou.
- **Com Central:** coleta automática até a capacidade em pessoas (20 + 12 por nível, até o nível 10, custo do nível 250 × 1,9^(n−1)); passou disso, precisa de outra Central e as salas mais novas ficam manuais.
- **Offline:** o que a Central cobre rende 50% da taxa por até 8 h (mais 2 h por Depósito de ausência); o que fica de fora só acumula a reserva da sala. Efeito de jogo: quem joga pouco quer Central e salas de reserva longa (mercado, padaria); quem joga muito pode viver de toques.
- No simulador a Central cobre **moradores**; no protótipo (P2) ela cobre qualquer sala que rende, medida em pessoas. Divergência anotada na seção 8.

## 6. Gemas: entradas e ralos

**Entradas (P3, não mudaram):** 331 gemas únicas e no máximo 31 por semana (diárias, baú, vistoria). Gemas só vêm de missões; o simulador deixou de dar gema por andar e por evento fiscal.

**Ralos simulados** (ordem de compra do robô; preços inventados, a P3 sugeriu 25, 30 e 40/90/180):

| Ordem | Ralo | Gemas | Efeito |
|---|---|---|---|
| 1 | Pedreiro 2 | 30 | obras em paralelo |
| 2 | Pedreiro 3 | 60 | |
| 3 | Vaga extra na fila | 25 | +1 obra enfileirada |
| 4 | Pedreiro 4 | 100 | |
| 5 | Depósito de ausência | 30 | +2 h no teto offline |
| 6 | Pedreiro 5 | 150 | |
| 7 | Vaga extra na fila | 25 | |
| 8 | Depósito de ausência | 30 | |
| 9 | Pedreiro 6 | 220 | |
| | **Total** | **670** | contra 331 + 31 por semana de entrada |

Resultado (30 dias): o ativo entra com 331 + 96 e gasta 420 (5 pedreiros, 2 vagas, 1 depósito) com 7 sobrando; o casual gasta 395; quem só entra offline gasta 215 e termina com 4 pedreiros. O 6º pedreiro (220) é a meta de longo prazo. Isso responde ao achado da P3 ("o ralo de pedreiro some em ~36 min"): sem alojamento e com preços maiores, o 2º pedreiro custa 30 gemas, que pela curva da P3 chegam em cerca de 25 min de jogo ativo, e o 6º só aparece depois de semanas.

**Ralos que o simulador não mede, e faltam** (todos inventados): acelerar obra (1 gema por 10 min restantes, já existia), detalhes de ambiente (5 a 30 gemas, ~30 itens só visuais, já proposto pela P3), troca extra de missão diária (1 gema), kit de reinauguração (10 gemas: a primeira obra do prédio novo sai de graça), e **reforma instantânea de 1 nível** (3 gemas, pensada para o jogador casual; não simulada). Só os cosméticos e o kit não mexem na economia.

## 7. De onde vem cada número

Contagem na tabela completa abaixo (155 números): FONTE 2, PROJETO 25, HERDADO 27, INVENTADO 101. **A pesquisa deu a forma de cada regra (dependência, demanda, relógio, combo, raiz quadrada), nunca o número.** Preços, rendas, capacidades e percentuais da v0.4 são inventados e foram calibrados só contra o robô. Aluguéis do Highrise, rendas do Tiny Tower e fórmulas de Idle Miner não foram achados (relatório, seção 9) e não entraram.

## 8. Riscos, divergências e limites do método

1. **Dependência não aperta o robô.** Sem as regras de variedade o resultado é idêntico: o robô já constrói os 4 serviços para ganhar satisfação (os 4 serviços ficam com cerca de 15% das salas e pesam 20% da satisfação). Sem eles, a renda cai a um terço e não há ★5, então o sistema tem peso, mas o jogador-robô nunca fica "esperando por uma dependência". Para apertar de verdade: exigir cobertura de 100% e não 50%, ou serviços mais caros. Não testei.
2. **Escritório ainda domina** (54% da renda no andar 40). Sugestão: limite de 1 por andar acima do 25º, ou escritório a 2,4. Não rodei.
3. **Baterias nunca foram construídas** (o gerador de subsolo sempre bastou) e **mercado quase não é escolhido** (0 a 2 por prédio): ou os números estão folgados demais, ou o robô não sabe valorizar o relógio longo.
4. **O robô não joga como pessoa:** não erra, não tem preguiça, não clica em evento no momento certo. Os 9 dias do ativo são um piso.
5. **Divergências com o protótipo (P2):** (a) a Central do simulador cobre moradores, a do jogo cobre qualquer sala medida em pessoas; (b) o protótipo não tem níveis de sala, estrelas, energia, satisfação, serviços, subsolo, combos nem demanda; só o que está em `balance.json` com campo lido pelo código funciona hoje; (c) o simulador dá +6% de renda por nível de morador e o protótipo +3%.
6. **Elevador** virou infraestrutura sem sala. Se a P1/P4 quiserem uma sala de elevador, é preciso arte e decisão.
7. **Lobby de 6 espaços e Central de 3** seguem a arte; o balanço do lobby (só bônus de satisfação e +20% no comércio do térreo) é inventado.
8. **Não conferi o jogo no navegador** (só testes e build). A arte nova entra pelo atlas da P4.

## 9. O que entrou no PR (`src/data/balance.json`)

Detalhes na descrição do PR. Resumo: kitinete, banca, escritório e apto grande (4×2) jogáveis; Central, lobby e área verde recalibrados; faz-tudo, lavanderia, segurança, creche, gerador e baterias com dados completos e `wip:true`; `stockSeconds` por sala (relógio); bloco `v04` com dependências, demanda, combos, prestígio e ralos de gema; três testes (a arte existe no atlas, tamanhos conferem, serviços ficam fora do menu).

## 10. Fontes (lidas no relatório de gênero de 09/12/2026)

Relatório completo: `pesquisa/relatorio-genero.md`. Usadas aqui: Tiny Tower (Thonky, Fandom Stock, Tiny Tower Tips: custo ≈ 150·n², tempo linear, demanda por categoria, estoque 1.008 a 2.016, 12 moedas/min); Project Highrise (guias de Steam: tamanhos, serviços, aluguéis e pré-requisitos; fórum: serviços custam mais do que rendem); SimTower (patcoston.com: elevador 17 por cabine); Kairosoft (wiki.gg: combos, raio 2); Math of Idle Games I a III e GDC (Pecorella: √, +50% a +200%, teto de offline); Cookie Clicker (wiki); Idle Idol (coeficiente); Eric Guan (relógios); dev.to (metas de ritmo, opinião de um autor).

## Anexo: tabela completa de números e origem

| Grupo | Número | Valor | Origem | Nota |
|---|---|---|---|---|
| Prédio | espaços por andar | 12 | PROJETO | regra do usuário |
| Prédio | andares (teto da v1) | 40 | PROJETO | P2: maxFloors 40 |
| Prédio | subsolos | 3 | HERDADO | v0.3 |
| Prédio | subsolo rende x1,5 em serviços de base | 1.5 | PROJETO | regra do usuário: energia no subsolo |
| Escritório | máximo por andar: 2 até o andar 25, 1 acima | 2 / 1 | INVENTADO | v0.5: reduz a dominância do escritório |
| Prédio | esqueleto do andar: custo 70 x 1,50^(andar-2) | 70 / 1,50 | HERDADO | v0.3. A pesquisa mostra Tiny Tower polinomial (150·n²); testamos a alternativa em 'Variantes' |
| Prédio | esqueleto: tempo 20 x (1+0,22(andar-1)) s | 20 / 0,22 | HERDADO | tempo linear no andar casa com Tiny Tower (0,5 h por andar, lido) |
| Prédio | custo de sala x 1,10 por andar acima do 1º | 1.1 | HERDADO | v0.3 |
| Prédio | tempo de sala + 20% por andar | 0.2 | HERDADO | regra do usuário (andar alto demora mais) |
| Prédio | tempo x 1,03 por repetição do tipo | 1.03 | HERDADO | regra do usuário; valor da v0.3 |
| Prédio | renda + 8% por andar | 0.08 | HERDADO | v0.3 (Highrise tem bônus de altura, +2,5 a +20 por andar acima do 10º: lido, outro formato) |
| Prédio | dinheiro inicial | 100 | HERDADO | P2: startMoney 100 |
| Catálogo | kitinete: espaços | 1 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | kitinete: custo base x taxa^n | 14 x 1.05 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | kitinete: renda base por segundo | 0.19 | INVENTADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | kitinete: tempo de obra base (s) | 4 | INVENTADO |  |
| Catálogo | kitinete: libera com (moradores, nível) | 0, 1 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | apto: espaços | 2 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | apto: custo base x taxa^n | 27 x 1.053 | HERDADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | apto: renda base por segundo | 0.4 | HERDADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | apto: tempo de obra base (s) | 6 | INVENTADO |  |
| Catálogo | apto: libera com (moradores, nível) | 0, 1 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | familia: espaços | 5 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | familia: custo base x taxa^n | 95 x 1.09 | HERDADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | familia: renda base por segundo | 1.3 | HERDADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | familia: tempo de obra base (s) | 16 | INVENTADO |  |
| Catálogo | familia: libera com (moradores, nível) | 15, 3 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | apto_grande: espaços | 4×2 andares | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | apto_grande: custo base x taxa^n | 230 x 1.1 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | apto_grande: renda base por segundo | 2.3 | INVENTADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | apto_grande: tempo de obra base (s) | 30 | INVENTADO |  |
| Catálogo | apto_grande: libera com (moradores, nível) | 40, 4 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | banca: espaços | 2 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | banca: custo base x taxa^n | 107 x 1.06 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | banca: renda base por segundo | 1.0 | INVENTADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | banca: tempo de obra base (s) | 14 | INVENTADO |  |
| Catálogo | banca: libera com (moradores, nível) | 4, 1 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | padaria: espaços | 4 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | padaria: custo base x taxa^n | 210 x 1.09 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | padaria: renda base por segundo | 2.1 | INVENTADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | padaria: tempo de obra base (s) | 22 | INVENTADO |  |
| Catálogo | padaria: libera com (moradores, nível) | 10, 2 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | mercado: espaços | 4×2 andares | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | mercado: custo base x taxa^n | 520 x 1.12 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | mercado: renda base por segundo | 5.0 | INVENTADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | mercado: tempo de obra base (s) | 40 | INVENTADO |  |
| Catálogo | mercado: libera com (moradores, nível) | 25, 3 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | escritorio: espaços | 3 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | escritorio: custo base x taxa^n | 700 x 1.1 | HERDADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | escritorio: renda base por segundo | 2.4 | INVENTADO | renda por espaço sobe com o tamanho da sala (0,19 a 0,33/s por espaço) |
| Catálogo | escritorio: tempo de obra base (s) | 45 | INVENTADO |  |
| Catálogo | escritorio: libera com (moradores, nível) | 20, 2 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | central: espaços | 3 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | central: custo base x taxa^n | 300 x 1.6 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | central: tempo de obra base (s) | 30 | INVENTADO |  |
| Catálogo | central: libera com (moradores, nível) | 5, 1 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | lobby: espaços | 6 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | lobby: custo base x taxa^n | 500 x 2.0 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | lobby: tempo de obra base (s) | 40 | INVENTADO |  |
| Catálogo | lobby: libera com (moradores, nível) | 10, 2 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | area_verde: espaços | 3 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | area_verde: custo base x taxa^n | 180 x 1.3 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | area_verde: tempo de obra base (s) | 16 | INVENTADO |  |
| Catálogo | area_verde: libera com (moradores, nível) | 12, 2 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | gerador: espaços | 4 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | gerador: custo base x taxa^n | 233 x 1.27 | HERDADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | gerador: tempo de obra base (s) | 23 | INVENTADO |  |
| Catálogo | gerador: libera com (moradores, nível) | 0, 1 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | baterias: espaços | 3 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | baterias: custo base x taxa^n | 330 x 1.35 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | baterias: tempo de obra base (s) | 28 | INVENTADO |  |
| Catálogo | baterias: libera com (moradores, nível) | 25, 3 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | faztudo: espaços | 2 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | faztudo: custo base x taxa^n | 150 x 1.3 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | faztudo: tempo de obra base (s) | 18 | INVENTADO |  |
| Catálogo | faztudo: libera com (moradores, nível) | 12, 2 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | lavanderia: espaços | 2 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | lavanderia: custo base x taxa^n | 190 x 1.3 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | lavanderia: tempo de obra base (s) | 18 | INVENTADO |  |
| Catálogo | lavanderia: libera com (moradores, nível) | 18, 3 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | seguranca: espaços | 3 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | seguranca: custo base x taxa^n | 320 x 1.35 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | seguranca: tempo de obra base (s) | 26 | INVENTADO |  |
| Catálogo | seguranca: libera com (moradores, nível) | 30, 4 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Catálogo | creche: espaços | 4 | PROJETO | tamanho do pedido do usuário ou do atlas da arte (P4) |
| Catálogo | creche: custo base x taxa^n | 420 x 1.4 | INVENTADO | taxa por sala fica na faixa 1,05 a 1,40; fontes dizem 1,07 a 1,15 para geradores de idle (Math of Idle I, Tuts+). Para salas únicas por andar a taxa maior é escolha nossa |
| Catálogo | creche: tempo de obra base (s) | 32 | INVENTADO |  |
| Catálogo | creche: libera com (moradores, nível) | 40, 5 | INVENTADO | regra do usuário: moradores e nível desbloqueiam; limiares nossos |
| Gente | kitinete: moradores | 1 | INVENTADO | Tiny Tower: 5 por andar residencial (lido); Highrise não lista |
| Gente | apto: moradores | 2 | INVENTADO | Tiny Tower: 5 por andar residencial (lido); Highrise não lista |
| Gente | familia: moradores | 6 | INVENTADO | Tiny Tower: 5 por andar residencial (lido); Highrise não lista |
| Gente | apto_grande: moradores | 10 | INVENTADO | Tiny Tower: 5 por andar residencial (lido); Highrise não lista |
| Gente | banca: funcionários | 1 | INVENTADO | Tiny Tower: 3 por andar comercial (lido) |
| Gente | padaria: funcionários | 2 | INVENTADO | Tiny Tower: 3 por andar comercial (lido) |
| Gente | mercado: funcionários | 4 | INVENTADO | Tiny Tower: 3 por andar comercial (lido) |
| Gente | escritorio: funcionários | 5 | INVENTADO | Tiny Tower: 3 por andar comercial (lido) |
| Dependências | estrela de moradia ★2..★5 exige variedade de | (1, 2, 4, 6) | INVENTADO | forma FONTE (Highrise: luxo exige N lojas e serviços diferentes); contagens nossas |
| Dependências | estrela de escritório ★2..★5 exige variedade de | (1, 2, 3, 4) | INVENTADO | forma FONTE (Highrise: escritório exige restaurantes e serviços) |
| Dependências | cobertura mínima para contar a categoria | 0.7 | INVENTADO | serviço conta se atende 70% dos moradores (era 50% na v0.4) |
| Dependências | capacidade de atendimento: faz-tudo/lavanderia/segurança/creche | 20/25/40/30 pessoas | INVENTADO | Highrise: depósito atende 4 lojas (lido); não há capacidade de serviço publicada |
| Dependências | manutenção por serviço instalado (% da renda) | 1.2 | INVENTADO | forma FONTE: serviço custa mais do que rende (relato de jogadores, Highrise) |
| Demanda | clientes por morador / por funcionário | 0.4 / 1.0 | INVENTADO | forma FONTE: demanda por categoria cai ao empilhar do mesmo tipo (Tiny Tower v1.5) |
| Demanda | parte da demanda: banca/padaria/mercado | 25% / 40% / 35% | INVENTADO |  |
| Demanda | capacidade de clientes: banca/padaria/mercado | 6 / 14 / 36 | INVENTADO |  |
| Demanda | passantes (renda mínima do comércio sem demanda) | 0.1 | INVENTADO |  |
| Demanda | almoço: escritório rende de 50% a 100% conforme a oferta de comida | 0.5 | INVENTADO | forma FONTE: refeição por horário (Highrise) |
| Combos | cafe_da_manha | +15% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Combos | vila | +10% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Combos | hora_do_almoco | +20% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Combos | lar_completo | +12% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Combos | guarita | +10% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Combos | crechinha | +20% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Combos | pateo | +8% | INVENTADO | forma FONTE: Kairosoft (Mega Mall, Hot Springs). Percentuais e nomes nossos |
| Central | capacidade base (pessoas) | 20 | INVENTADO | P2 usava 10; subimos porque prédio de 40 andares tem 200 moradores |
| Central | capacidade por nível | 12 | INVENTADO | P2 usava 8 |
| Central | nível máximo da Central | 10 | INVENTADO | P2 usava 5 |
| Central | custo do nível: 250 x 1,9^(n-1) | 250 / 1,9 | INVENTADO |  |
| Central | coleta manual online rende | 0.9 | INVENTADO |  |
| Central | valor da renda manual na média | 0.6 | INVENTADO |  |
| Estoque | reserva (s de produção) moradia/padaria/escritório/banca/mercado | 900/1800/1200/900/3600 | INVENTADO | forma FONTE: loja de Tiny Tower tem estoque 1.008 a 2.016 unidades, vende 12 moedas/min por item; loja cara = relógio longo (inferido no relatório) |
| Estoque | offline: taxa e teto | 50% até 8 h | HERDADO | 50% é a escolha de um autor (dev.to, opinião); teto fixo é criticado por Pecorella, por isso o teto sobe com 'Depósito de ausência' (+2 h, 2x) |
| Moradores | limiar do nível n: 500 x 4,3^(n-2) pontos | 500 / 4,3 | HERDADO | v0.3 (sim.py) |
| Moradores | renda + 6% por nível dos moradores | 0.06 | HERDADO | P2 usa 3% |
| Níveis e estrelas | nível 1..10: +8% por nível, x1,4 nos níveis 5 e 10 | 0,08 / 1,4 | HERDADO | v0.3; marcos por quantidade seguem AdCap (x2 aos 25 e 50, lido) |
| Níveis e estrelas | estrela: +25% da renda por ★, exige nível 10 | 0.25 | HERDADO | v0.3 |
| Níveis e estrelas | custo nível 4 x 1,6^(n-1); estrela 30 x 3,5^(e-1) do custo da sala | 4/1,6 e 30/3,5 | HERDADO | v0.3 |
| Níveis e estrelas | satisfação mínima ★2..★5 | (0.55, 0.65, 0.75, 0.85) | HERDADO | v0.3 |
| Níveis e estrelas | nível dos moradores mínimo ★2..★5 | (3, 4, 6, 8) | HERDADO | v0.3 |
| Marcos | x1,25 aos 10, x1,25 aos 25, x1,5 aos 50 espaços equivalentes | 1,25/1,25/1,5 | HERDADO | forma FONTE (AdCap x2 aos 25 e 50) |
| Energia | base / gerador / baterias à noite | 6 / 5 / 10 | INVENTADO |  |
| Elevador | capacidade 14 + 12 por elevador; custo 267 x 1,30^n | 14/12 | HERDADO | v0.3; agora infraestrutura sem espaço (não há arte de sala). SimTower: 17 por cabine (lido) |
| Satisfação | pesos: elevador, energia, serviços, ruído, verde, lobby | {'elevador': 0.25, 'energia': 0.2, 'servico': 0.2, 'ruido': 0.15, 'verde': 0.1, 'lobby': 0.1} | INVENTADO |  |
| Satisfação | satisfação move a renda: moradia 30%, comércio 15%, escritório 15% | 0,30/0,15/0,15 | HERDADO | v0.3 |
| Ciclo dia/noite | 1 dia do jogo = 24 min; dia 7-19 h; rush 7-9 e 17-19 | 1440 s | PROJETO | P1/P2 (clock.cycleSeconds 1440) |
| Ciclo dia/noite | perfil horário: moradia 0,5 dia / 1,5 noite; comércio 1,5 / 0,5; escritório 2,0 / 0 |  | PROJETO | regra do usuário: comércio só de dia, funcionários vão embora; valores da v0.3 |
| Eventos | intervalo 8 min, 3 min de duração; VIP 2x por 90 s a cada 20 min |  | HERDADO | v0.3 |
| Eventos | Vistoria aprovada: satisfação >= 70% (gema vem só da missão da P3) | 0.7 | PROJETO | P3 rotinas.md |
| Gemas | gemas das missões únicas | 331 | PROJETO | P3 gemas.md (221 missões) |
| Gemas | renováveis | 31/semana no máximo | PROJETO | P3 gemas.md |
| Gemas | curva usada no simulador: 163 por andar + 168 por tempo de jogo (tau 250 min) |  | INVENTADO | calibrada na tabela medida da P3 (30 min = 39, 120 min = 123, 600 min = 200) |
| Gemas | ralo 1: ped | 30 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 2: ped | 60 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 3: fila | 25 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 4: ped | 100 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 5: dep | 30 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 6: ped | 150 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 7: fila | 25 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 8: dep | 30 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Gemas | ralo 9: ped | 220 | INVENTADO | P3 sugeriu 25 (fila), 30 (depósito), 40/90/180 (pedreiro); subimos os pedreiros e acrescentamos 2 compras |
| Prestígio | selos = floor(25 x raiz(renda da rodada / 1e9)) | 25 / 1e9 | INVENTADO | forma FONTE: raiz quadrada, AdCap 150·√(R/1e15) (Math of Idle III). Constantes nossas |
| Prestígio | bônus por selo | 0.04 | INVENTADO | AdCap dá +2% por anjo e Cookie Clicker +1% por chip (lidos); dobramos para o ciclo de dias |
| Prestígio | Reinauguração mantém dos níveis de moradores (acima do 1) | 0.6 | INVENTADO | o relógio dos moradores era o gargalo; v0.5 |
| Prestígio | aviso para reinaugurar quando o ganho passa de | +50% | FONTE | regra do GDC (Pecorella): reiniciar a +50% a +200% |
| Prestígio | espera após o andar 40 antes de reinaugurar (robô) | 24 h | HERDADO | v0.3 |
| Ritmo | primeira compra em até 60 s; primeira automação (Central) em 3 min |  | FONTE | metas do dev.to (opinião de um autor, 7 jogos pequenos). Medido: compra em 0 s, Central em 3 min |
