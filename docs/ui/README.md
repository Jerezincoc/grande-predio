# Grande Prédio · Design de UI (P1)

Mockups interativos: abra `docs/ui/mockups/index.html` (telas do jogo) e `docs/ui/mockups/componentes.html` (kit). Tudo é desenhado por código com o mesmo motor de `tools/sprites/` (sem imagens, sem fontes externas). Parâmetros de URL úteis em `index.html`: `?d=cel|land|pc&f=dia|tarde|noite&m=obras|salas|reforma|energia|ficha&sel=andar,sala`.

Base: `docs/direcao-criativa/` (paleta, regras de pixel art, lista de proibidos, ciclo dia/noite). Este documento só define a interface; não implementa o jogo.

## 1. Princípios

1. **O prédio é a tela.** A UI é a moldura (como as lajes e o brise-soleil do prédio): painéis de concreto escuro com borda entalhada, pequenos, que nunca cobrem a vida das salas por mais tempo que o necessário. No celular o menu aberto ocupa no máximo 62% da altura e a sala escolhida rola para ficar visível.
2. **Âmbar é sagrado.** `#FFD36B` só para luz, dinheiro e a ação principal da tela (um botão âmbar por vez).
3. **A UI respira com o ciclo.** Mesmos componentes nas três fases; só trocam variáveis de cor (seção 8).
4. **Pixel de verdade.** Cantos entalhados (sem `border-radius`), sombras de 2 px sem desfoque, animação em passos (`steps`), nada de gradiente suave, glow ou vidro fosco. Sem emoji como ícone.
5. **Humor só no ambiente.** Texto da UI é seco e curto. O humor da interface mora no **mural** (avisos de papel colado, estilo aviso de elevador), nunca nos operários.
6. **Nada de urgência falsa:** sem contagem regressiva de oferta, sem pop-up de anúncio, sem ranking (fora da v1).

## 2. Grade e escala

- **1 pixel de arte da UI = 2 px de CSS** (`--u: 2px`). Bordas de 1u, sombras de 1u a 2u, botão com 12u de altura mínima (24 px) e alvo de toque de 24u (48 px).
- **Escala inteira em pixels físicos.** O prédio tem 216 px de largura (moldura 4 + núcleo 16 + 3 salas de 64 + moldura 4). Escala = `floor(larguraFísicaDaÁrea / 216)`, mínimo 2, e o que sobra vira céu dos lados. Exemplo: celular de 1080 px físicos (3x) → escala 5, que preenche 360 px de CSS sem sobra; PC de 768 px de área → escala 3. Nunca escala fracionária e nunca suavização (`image-rendering: pixelated`).
- Áreas seguras: respeitar `env(safe-area-inset-*)` (entalhe e barra de gestos); HUD e navegação ficam dentro dela, a arte do céu vai até a borda.

## 3. Layout de tela

### 3.1 Celular em retrato (a tela principal de jogo)

```
┌───────────────────────────┐
│ MOEDAS (+/s)  RELÓGIO  GEMAS │  HUD linha 1
│ ENERGIA ▮▮▮▯  ★★★☆☆  ⛑⛑⛑   │  HUD linha 2
├───────────────────────────┤
│  [mural: aviso colado]       │
│        prédio em corte       │  rolagem vertical
│  (telhado→andares→subsolo)   │  1 dedo arrasta, toque numa sala abre a ficha
├───────────────────────────┤
│ (folha do menu: sobe 62%)    │  só quando aberta
│ OBRAS  SALAS  REFORMA ENERGIA│  navegação inferior, 48 px
└───────────────────────────┘
```
Navegação embaixo (alcance do polegar). Tocar no item ativo fecha a folha. A folha sobe em 5 passos de 48 ms; arrastar para baixo também fecha.

### 3.2 Celular em paisagem e PC

```
┌ HUD numa linha: MOEDAS · GEMAS · ENERGIA ───────── ★★★ ⛑⛑⛑ · RELÓGIO ┐
├──┬──────────────────────────────────────────────┬─────────────────┤
│  │                                              │  MENU / FICHA   │
│ N│            prédio em corte (centro)          │  coluna fixa    │
│ A│                                              │  (sempre aberta)│
│ V│                                              │                 │
└──┴──────────────────────────────────────────────┴─────────────────┘
```
Trilho de ícones à esquerda (rótulo vira `title`/dica ao passar o mouse), coluna de menu fixa à direita (340 px no PC, 224 px em paisagem). Atalhos no PC: `1` obras, `2` salas, `3` reforma, `4` energia, `Esc` fecha, setas rolam o prédio, roda do mouse rola, `Espaço` pausa o ciclo.

### 3.3 Cena

Fundo fixo (céu em faixas com dithering, skyline em duas camadas, estrelas à noite) e o prédio rola por cima. **Seleção** de sala: contorno âmbar tracejado "formigas marchando" (4 quadros). **Passar o mouse** (PC): contorno creme contínuo. Salas de obra e estrutura (`ESTRUTURA`) não são selecionáveis.

## 4. HUD

| Item | Conteúdo | Regra |
|---|---|---|
| **Moedas** | ícone + total em âmbar (3x) + renda por segundo embaixo (1x, `+84/S`) | Renda muda com a fase (dia/entardecer/noite). Número formatado: `999`, `1.234`, `123 mil`, `3,40 mi`, `bi`, `tri` (função `fmt`). |
| **Relógio** | ícone da fase (sol, poente, lua) + hora `HH:MM` + nome da fase. PC e paisagem mostram o arco do dia com o ícone andando | Um dia = 72 s no protótipo; valor final vem da P5. Toque abre as opções "fixar dia/noite". |
| **Gemas** | ícone azul + total | Azul-azulejo, nunca âmbar (âmbar é dinheiro). Piscada de 4 quadros ao gastar. |
| **Energia** | barra azul em segmentos + `%` | Abaixo de 20% a barra vira terracota e pisca em 2 passos; as salas apagam do topo para baixo (ver Subsolo). |
| **Estrelas** | 5 estrelas, vazias apagadas | Estrela vazia continua visível (forma, não só cor). |
| **Pedreiros** | capacetes anônimos: cheio = trabalhando, apagado = livre | Sem nome. As cores dos capacetes são só silhueta. |

O contador de moedas sobe em passos de 4 por segundo (nunca animação contínua) e faz um pulo de 3u quando uma moedinha chega.

## 5. Menus

Todos abrem como folha (celular) ou coluna (PC). Título 3x, botão fechar `X`. Um botão âmbar por card, no máximo.

- **OBRAS** (`1`): capacetes (quantos livres), uma carta por obra em andamento (nome, barra, `FALTA mm:ss`, botão `ACELERAR ◆12`), carta `NOVO ANDAR` (custo, tempo, `CONSTRUIR`) e `CONTRATAR` pedreiro com gemas. O selo no ícone mostra obras em andamento.
- **SALAS** (`2`): catálogo para a vaga selecionada. Cada linha: miniatura da sala 64×40 (a própria arte), nome, chip `DIA`/`NOITE`, uma frase, custo, `INSTALAR`. Sem vaga selecionada, o topo pede para tocar numa vaga. Bloqueios mostram o motivo escrito (`FALTAM 18,5 MIL`, `MÁX. 2 POR ANDAR`).
- **REFORMA** (`3`): estrelas do prédio e o que falta para a próxima, uma carta por sala com nível `7/20`, barra, `+8% POR NÍVEL` e `REFORMAR`. Abaixo, **efeitos ativos** em chips: buff (seta para cima, borda verde), debuff (seta para baixo, borda terracota), sinergia (ícone de prédio, borda azul). Chips sempre têm sinal e forma, nunca só cor.
- **ENERGIA** (`4`): gauge do subsolo (`62/100`, geração, consumo), gerador por carta com `MELHORAR`, gerador fechado com cadeado e um aviso do mural.
- **FICHA DA SALA** (toque na sala): nome e andar, chip `ATIVA`/`DESCANSO`, renda por segundo na fase atual, horário (abre 6h, fecha 17h; moradores chegam 18h), nível, `REFORMAR` e chips de efeitos. Toque numa vaga abre `SALAS`.
- **Configurações** (engrenagem no relógio): som, música, reduzir animações, fixar dia ou noite, tamanho do texto, idioma. Não desenhado em detalhe nesta versão.

## 6. Tipografia

- **Prumo (pixel 5×7, autoral, no repositório em `pixfont.js`)**: HUD, números, botões e rótulos. Só maiúsculas, acentos completos do português (Á À Â Ã É Ê Í Ó Ô Õ Ú Ç). Tamanhos: **1x** só como apoio (renda, rótulo auxiliar), **2x** rótulo e botão, **3x** número principal, **4x** título de tela. Números tabulares (todos de 5 px). Entre letras 1 px.
- **Serifada humanista (Fraunces ou Young Serif, OFL)** só em texto corrido e no mural, 13 a 15 px, sempre creme sobre painel escuro (contraste 4,5:1 ou mais). No protótipo cai em Georgia.
- Caso o time prefira não manter uma fonte própria: Pixelify Sans ou Silkscreen (OFL) servem como substitutas, mas perdem a unidade com os ícones 9×9.

## 7. Componentes (ver `componentes.html`)

Tokens em `ui.css`: `--concreto #CDBFA8`, `--concreto-s #A8997F`, `--concreto-ss #6D6354`, `--tinta #2B2024`, `--terracota #C8664A`, `--azul #4F7FA0`, `--verde #5F8A6A`, `--ambar #FFD36B`, `--ambar-s #C99A2E`, `--creme #F3E2C4`.

- **Painel entalhado** (`.pn`): fundo `--panel`, borda 1u `--borda` com cantos cortados, realce interno no topo e sombra interna embaixo.
- **Botão**: primário âmbar (a ação da tela), secundário concreto, suave (painel), alerta terracota (demolir). Estados: repouso (sombra 2u), pressionado (desce 2u, sem sombra), desligado (cinza-quente opaco, com motivo ao lado), foco (contorno creme de 2u, para teclado e controle).
- **Barra**: segmentos de 4u, cor por significado (âmbar progresso, azul energia, verde bom, terracota alerta), realce de 1u no topo.
- **Chip**: buff, debuff, sinergia.
- **Mural**: papel creme, serifada, levemente girado (1°), fita terracota; some em ~4 s; no máximo um por vez.
- **Ícones 9×9** (`pixfont.js`): moeda, gema, energia, estrela, capacete, sol, poente, lua, martelo, prédio, engrenagem, cadeado, mais, check, seta, som, aviso. A moeda e a gema nunca mudam entre dia e noite.
- **Miniatura de sala**: a própria arte da sala 64×40 na fase atual, com moldura de 1u.

## 8. Estados de dia, entardecer e noite na UI

Só mudam variáveis (mesma ideia da troca de rampa da arte):

| Variável | Dia | Entardecer | Noite |
|---|---|---|---|
| `--panel` | `#3A2C30` | `#3A2526` | `#241F36` |
| `--borda` | `#A8997F` (concreto) | `#C8664A` (terracota) | `#55597F` (azul frio) |
| `--sombra` (fundo da cena) | `#241A1D` | `#241518` | `#14121F` |
| Ícone do relógio | sol | poente | lua |
| Ganho | moedinha voa até o contador | luzinha âmbar sobe da janela | luzinha âmbar sobe da janela |
| Salas | comércio aceso, moradia dim | comércio apaga, moradia acende uma a uma | comércio apagado, moradia acesa |

A troca dura 6 a 10 s, com dithering (como no céu). A opção de **fixar dia ou noite** vive nas configurações e no toque no relógio. No prédio, o texto e os ícones ficam iguais nas três fases (legibilidade antes de tudo).

## 9. Animação e feedback

Regra geral: tudo em **passos** (`steps`), 4 a 7 quadros, 240 ms ou menos; nenhuma animação bloqueia o toque; todas têm opção de desligar ("reduzir animações" também respeita `prefers-reduced-motion`).

| Evento | Feedback |
|---|---|
| Toque em botão | Desce 2u; solta e volta; toca clique curto (P6) |
| Botão desligado | Pulo de 3u + mural com o motivo |
| Abrir folha (celular) | Sobe em 5 passos de 48 ms |
| Selecionar sala | Contorno tracejado marchando; prédio rola até a sala |
| Ganho (toque ou coleta) | Dia: moedinha voa até o HUD em 7 passos, contador pula. Noite: luzinha sobe 70 px e some |
| Gastar gemas | Gema pisca 4 quadros, número cai de uma vez |
| Obra pronta | Mural "obra pronta", capacete volta ao apagado, selo do ícone some |
| Nova estrela | 5 estrelas piscam em sequência, 1 passo cada |
| Mudar de fase | Dithering do céu e troca das variáveis em 6 a 10 s; sem tremor de tela |
| Energia crítica (<20%) | Barra terracota pisca em 2 passos; aviso no mural; salas apagam do alto para baixo |

## 10. Acessibilidade e toque

- Alvo mínimo 48 px de CSS; espaçamento mínimo de 8 px entre alvos.
- Contraste de texto ≥ 4,5:1 (creme sobre painel escuro). Nenhuma informação só por cor: ícone + forma + texto.
- Texto escalável (configuração de 1x a 2x para os rótulos 1x e 2x); números principais sempre 3x ou maior.
- Navegável por teclado e controle (foco visível de 2u); leitores de tela recebem `aria-label` com o texto do rótulo (o protótipo já faz isso nos rótulos pixel).
- Reduzir animações, fixar dia ou noite, modo daltônico (troca verde/terracota por padrões listrados nos chips e barras).

## 11. Para quem implementa

- `pixfont.js` (fonte, ícones, `fmt`) e `ui.css` (tokens e componentes) são a fonte da verdade e podem ser portados 1:1; no jogo final recomendo renderizar o texto Prumo para um atlas PNG com o mesmo script de build da P4.
- O desenho do prédio em `index.html` (`desenhaPred`) reutiliza as três salas do moodboard e aproxima as fases com `light()`; as salas e as fases reais virão da P4 por troca de rampa.

### Pontos em aberto (decisões para o usuário ou outros pilares)

1. **3 salas ou 4 vagas por andar?** A direção criativa define 3 salas e um núcleo; a economia v0.2 usa 4 vagas por andar. O layout aqui parte de 3 (largura 216 px). Com 4 vagas o prédio passa a 280 px e a escala no celular cai de 5 para 3 (ainda legível); precisa de decisão da P0 e P5.
2. **Quantas telas de obra "andar novo" vs reforma** e se gemas aceleram qualquer obra (P5).
3. **Coleta ativa**: o idle coleta sozinho; o toque em sala dá um bônus pequeno (moedinha/luzinha). Confirmar com P2 se existe coleta manual.
4. **Fonte própria (Prumo) ou Pixelify Sans** (seção 6).
5. **Salas faltantes** no catálogo: escritório, loja e portaria têm miniatura provisória até a P4 desenhar.
6. **Som da UI** (clique, moeda, obra pronta) fica com a P6.
