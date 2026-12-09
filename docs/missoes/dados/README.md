# Dados de missões

| Arquivo | O que tem |
|---|---|
| `missoes.exemplo.json` | etapas, trilhas, 221 missões, `refs` de economia |
| `recompensas.json` | tiers de gemas, critérios, orçamento, renováveis, ralos sugeridos |
| `rotinas.exemplo.json` | modelos de diárias, baú semanal, vistoria |
| `ambientes.exemplo.json` | ambientes, humor e sequência de detalhes liberados por missões |
| `relatorio-validacao.txt` | saída de `ferramentas/validar.py` com a economia v0.3 |

## Campos de uma missão

| Campo | Significado |
|---|---|
| `id`, `titulo`, `texto` | identificador, título curto e aviso do mural (pt-BR) |
| `etapa`, `trilha`, `tipo` | onde aparece e de que tipo é |
| `cond` | lista de condições (todas precisam valer): `{m: métrica, op: ">=", v: valor ou "$ref"}` |
| `gemas` | tier (`"R2"`) ou 0; o valor sai de `recompensas.json` |
| `caixa_min` | recompensa em minutos de renda média |
| `requer` | missões que precisam estar concluídas antes de a missão aparecer |
| `sim` | `false` se o simulador da P5 ainda não mede a métrica |
| `ritmo` | `{perfil, jogado_min}`: minuto de jogo em que a meta deve ser atingida (recalibrada por script) |
| `detalhe` | detalhe de ambiente liberado (a lista completa fica em `ambientes.exemplo.json`) |
| `oculta` | missão de achado, só aparece depois de cumprida |

Uma missão cuja condição já vale ao aparecer é concluída na hora. Missões são idempotentes: o motor só compara o estado atual com a meta, e não guarda contagem própria, exceto nas métricas de evento (`..._hoje`, `coletas_manuais`).

## Métricas que o motor (P2) precisa expor

**Já medidas no simulador da P5:** `andar_max`, `salas_total`, `sala:<tipo>` (quantidade), `subsolo_salas`, `subsolos`, `pedreiros`, `renda_s`, `satisfacao`, `nivel_ge:<n>` (salas com nível n ou mais), `estrela_ge:<n>`, `ganho_total`, `ganho_sessoes` (lucro obtido durante sessões de jogo, sem o offline).

**Novas, das regras do usuário (ainda não simuladas):** `andares_completos` (12 de 12 espaços), `sala:apto_duplex`, `sala:apto_familiar`, `sala:area_verde`, `sala:lobby`, `central_cobranca` (quantidade), `central_nivel_max`, `central_cobertura_pct` (moradias atendidas), `central_folga_pct`, `central_lotada` (evento), `coletas_manuais` (evento), `moradores_total`, `moradores_nivel_ge:<n>`.

**De ciclo e achados:** `noites_vistas`, `janelas_acesas_noite_pct`, `rush_sem_gargalo`, `equipe_mora_pct`, `fases_coletadas_no_dia`, `noite_inteira_assistida`, `achado_visto`.

**De rotina (contadores do dia):** `obras_concluidas_hoje`, `niveis_subidos_hoje`, `estrelas_subidas_hoje`, `espacos_preenchidos_hoje`, `central_cobertura_no_fim_do_dia_pct`, `coletas_manuais_hoje`, `satisfacao_no_fim_do_dia`, `alertas_resolvidos_hoje`, `moradores_novos_hoje`, `fases_coletadas_hoje`, `janelas_acesas_pico_hoje`, `rush_sem_gargalo_hoje`, `entardecer_assistido_hoje`, `andares_com_equipe_residente`, `fila_cheia_ao_sair`.

## Rodar a validação

```
python3 -I ferramentas/gravar_linha_do_tempo.py ../../economia/simulador/sim_v04.py /tmp/linha.json 30   # ~2 min
python3 -I ferramentas/validar.py dados/missoes.exemplo.json dados/recompensas.json /tmp/linha.json
```

O gravador troca a classe `Jogo` do `sim.py` por uma subclasse que fotografa o prédio a cada 4 s (primeiros 5 min) e depois a cada 60 s de jogo ativo. Não altera o `sim.py`. A linha do tempo (alguns MB) não é versionada; gere de novo quando precisar.

O CI roda `docs/economia/simulador/teste_curto.py` (1 dia, perfil ativo) e confere as chaves da foto. O erro `KeyError: 'tot'` do gravador vinha de o `estado()` do simulador não trazer mais essa chave: a contagem por tipo agora sai de `salas()`.
