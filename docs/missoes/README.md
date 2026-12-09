# Grande Prédio: missões e progressão (P3)

Este é o desenho de missões do jogo: o que o jogador faz em cada etapa, como as gemas entram, como o tutorial ensina, o que muda a cada dia e como o prédio conta sua história sem personagens. Tudo está em dados (`dados/`) e foi conferido contra o simulador da economia (P5) por script (`ferramentas/`). Nada aqui implementa o jogo.

**Resultado da validação** (`dados/relatorio-validacao.txt`, economia v0.3 com 4 vagas por andar):
- primeira missão pronta em 10 s de jogo (meta: 30 s);
- nos primeiros 120 min de jogo ativo, o maior intervalo sem missão concluída é 9 min para o jogador ativo e 6 min para o casual (meta: 10 min);
- entre 120 e 600 min, no máximo 22 min (meta: 30 min);
- 331 gemas em missões únicas (alvo 340 ± 40) mais até 31 por semana em rotinas.

**Atenção:** as regras novas (12 espaços por andar, salas de tamanhos diferentes, Central de Cobrança, moradores) ainda não estão no simulador. As missões delas existem nos dados com `"sim": false`. As metas de ritmo precisam ser recalibradas quando a P5 atualizar o simulador (ver "Como recalibrar").

## Princípios

1. **Missão apresenta, não tranca.** Nada do jogo base exige missão. Elas dão rumo, uma gema ou um detalhe novo no prédio. O que libera uma sala é o andar, o morador ou a economia, nunca "falta uma missão".
2. **Gemas só vêm de missões** (regra do usuário). O ganho automático de 2 gemas por andar do simulador sai e vira as missões de marco de andar. O evento fiscal vira a "Vistoria aprovada" (com teto semanal).
3. **Sempre algo a fazer, nunca uma lista.** O Mural mostra 1 missão principal e até 2 missões de cantos. Ao concluir, a próxima entra. Missão já cumprida ao aparecer é resgatada na hora.
4. **Metas por ritmo, não por número solto.** As missões de preenchimento têm um minuto-alvo (`ritmo`) e o script calcula a meta com o simulador. Se a economia mudar, as metas acompanham.
5. **Sem urgência falsa.** Nenhuma contagem regressiva em vermelho, nenhuma sequência que se perde, nenhum anúncio. Diária perdida simplesmente some.
6. **Funciona com a janela fechada.** Tudo que o prédio faz sozinho (obra terminada, central coletando) conta ao voltar.
7. **Humor só no ambiente.** Os textos são avisos do mural do prédio, sem personagem, sem nome, sem fala de operário (ver `narrativa.md`).

## Estrutura: etapas e trilhas

O jogo tem 6 etapas ligadas à altura do prédio (as zonas da P5) e 3 grupos paralelos. A trilha de **Obras** é a principal: sempre há uma missão dela à vista.

| Etapa | Andares | O que apresenta | Missões |
|---|---|---|---|
| E0 Primeira obra | 1 a 3 | moradia, coleta manual, morador, fila de obras, Central de Cobrança, loja, andar novo | 8 (tutorial) |
| E1 Térreo e andares baixos | 3 a 10 | alojamento, descanso, luz e água, elevador, subsolo, reforma | 16 |
| E2 Casa de máquinas | 8 a 15 | depósito, reciclagem, oficina, segundo subsolo | 5 |
| E3 Andares médios | 10 a 25 | escritório, café, equipe completa, estrelas | 36 |
| E4 Topo | 26 a 39 | cobertura, painel solar, estrelas altas | 8 |
| E5 Inauguração | 40 | Reinauguração | 4 |
| Cantos do prédio | todos | colecionar, cuidar, observar o ciclo | 140 (opcionais) |
| Achados | todos | humor escondido nos ambientes | 4 ocultas |

As missões de **cantos** são opcionais e seguem trilhas temáticas (`gente`, `comercio`, `energia`, `reforma`, `renda`, `central`, `moradores`, `espacos`, `ciclo`). As de preenchimento (`ritmo`) são muitas e pequenas de propósito: dão um sinal de progresso entre dois marcos grandes.

## Tipos de missão

| Tipo | Exemplo | Para que serve |
|---|---|---|
| `obra` | construir 5 apartamentos | ensina a construir e a misturar |
| `marco` | chegar ao 10º andar | pontos altos, mais gemas |
| `sistema` | primeiro elevador, primeiro gerador | apresenta uma mecânica nova |
| `melhoria` | 10 salas no nível 5, 1ª sala com 5 estrelas | profundidade (reforma e estrelas) |
| `coleção` | 5 lojas, 3 cafés | variedade e sinergia |
| `cuidado` | satisfação acima de 95% | corrigir debuff, manter o prédio saudável |
| `central` | construir a 2ª central quando a primeira lotar | ensinar capacidade e níveis |
| `morador` | 50 moradores, 1º morador de nível 5 | gente como motor de desbloqueio |
| `espaco` | andar com 12 espaços ocupados, 1ª moradia duplex | ensinar as salas de tamanhos diferentes |
| `ciclo` | ver a primeira noite, rush sem fila | ensinar o dia e a noite |
| `renda`, `lucro` | passar de um patamar de renda ou de lucro | preenchimento de ritmo |
| `achado` | ler o bilhete do vaso morto | humor escondido, 1 gema |
| rotina | diárias e baú semanal | volta de todo dia (ver `rotinas.md`) |

## O que a regra nova muda nas missões

- **Andar de 12 espaços e salas de tamanhos diferentes.** Surgem as missões `espaco` (andar completo, moradia duplex, moradia familiar, área verde, lobby). Os tamanhos exatos são da P5; os dados usam nomes como `apto_duplex` e `apto_familiar` até isso fechar.
- **Central de Cobrança.** Sem central, a renda é coletada com um toque (o tutorial ensina isso primeiro). A central automatiza, tem capacidade e níveis; quando lota, é preciso outra. Por isso a central é o 5º passo do tutorial e tem uma trilha própria, que termina em "central no nível máximo".
- **Moradores.** Cada moradia traz gente, e moradores e seus níveis desbloqueiam coisas novas. A trilha `moradores` marca os degraus (10, 50, 100, 200 moradores, primeiro de nível 2, 3 e 5). O que cada nível libera é decisão da P5; abaixo está uma proposta.

**Proposta de desbloqueios por morador** (a confirmar com a P5):

| Gatilho | Libera |
|---|---|
| 1º morador | coleta automática passa a valer ao construir a central |
| 10 moradores | café |
| 1º morador no nível 2 | área verde |
| 10 moradores no nível 3 | moradia duplex |
| 1º morador no nível 5 | moradia familiar e lobby |

## Como as missões se encaixam na economia

- `dados/missoes.exemplo.json` cita métricas do estado do jogo (`andar_max`, `sala:loja`, `estrela_ge:3`, `moradores_total`...). A lista está em `dados/README.md`; a P2 as expõe e o motor só compara.
- As recompensas citam um tier (`"R2"`), e o valor em gemas fica em `dados/recompensas.json`. Reajustar o jogo é editar uma tabela.
- Tutorial, rotinas e narrativa usam os mesmos ids de missão, então apagar uma missão do arquivo é seguro se nenhum `requer` a citar.

## Como recalibrar quando a economia mudar

```
# 1. gravar a linha do tempo do simulador novo (~2 min)
python3 -I ferramentas/gravar_linha_do_tempo.py CAMINHO/sim.py /tmp/linha.json 30
# 2. recalcular as metas de ritmo
python3 -I ferramentas/calibrar_refs.py dados/missoes.exemplo.json /tmp/linha.json
# 3. conferir muros e orçamento
python3 -I ferramentas/validar.py dados/missoes.exemplo.json dados/recompensas.json /tmp/linha.json
```

Se o simulador novo trocar nomes de salas (`apto_duplex`...), acrescente a métrica em `gravar_linha_do_tempo.py` (as salas já saem de `estado()["tot"]`). Missões com `"sim": false` só passam a ser validadas quando o gravador expuser as métricas delas.

## Perguntas em aberto

1. **Tamanhos das salas.** A mensagem do usuário citou "apartamento de 2 espaços (duplex)", "4x2" e "espaço familiar 5". Preciso saber o tamanho exato de cada sala em espaços e quais cabem em 12.
2. **Central de Cobrança.** Custo, capacidade por nível, e se a coleta manual rende o mesmo que a automática. Dependem da P5.
3. **Ralo de gemas.** Com a economia v0.3 o jogador ativo chega a 6 pedreiros por alojamento em ~36 min de jogo. Comprar pedreiro com gema perde o sentido. Ver `gemas.md` para ralos sugeridos.
4. **Reinauguração.** As gemas persistem? E os pedreiros comprados com gema? Sugiro que as gemas persistam e os pedreiros não.
5. **Relógio.** As diárias usam o relógio do aparelho (não há servidor na v1). Aceitável?
