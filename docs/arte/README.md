# Arte das salas (P4)

Sprites de **todas as salas** do Grande Prédio, gerados por código a partir de `tools/sprites/` (decisão da direção criativa: o gerador é a fonte de verdade e o PNG é o que o jogo carrega).

- **Conferência:** abra `docs/arte/conferencia.html` (funciona por `file://`, depois de `npm run sprites`). Mostra os andares montados com 12 espaços, todas as salas por grupo com a nota de cada uma, os 9 estados de qualquer sala (3 fases × 3 níveis) e a folha dos pedreiros. Controles de fase, nível e zoom no topo.
- **Build:** `npm run sprites` (2 s, sem dependências) grava em `public/sprites/`. Os PNGs ficam versionados.

## Formato

- Largura = espaços × 16 px; altura 40 px por andar (sala de 2 andares: 88 px, com a laje de 8 px e o vão da escada dentro do sprite).
- Uma folha PNG por sala: **8 colunas = quadros** (loops de 4 quadros rodam duas vezes; quem anda cruza a sala em 8) e **9 linhas = fase × nível** (`linha = fase*3 + nível`, fase 0 dia, 1 entardecer, 2 noite).
- `public/sprites/atlas.json` (e `atlas.js` para a página de conferência) traz tamanho, espaços, andares, grupo e a nota de cada sala. Os pedreiros ficam em `pedreiros.png` (26×32, 4 colunas, 18 linhas = 6 ofícios × 3 pedreiros).
- **Nível (0, 1, 2)** é a reforma/estrela: 0 básica e meio improvisada (lâmpada pelada, fita adesiva, concreto aparente), 1 arrumada (papel de parede, cúpula, piso de madeira), 2 refinada (latão, azulejo, luzinhas, plantas). Obras: 0 estrutura e tijolo, 1 reboco e pintura, 2 acabamento.
- **Fases:** de dia o comércio trabalha e a moradia está vazia (gato, detalhes); ao entardecer o comércio fecha (alguém sai andando) e os moradores chegam; de noite o portão desce, a moradia acende e dorme. A troca é por rampa/luz (`light` com dithering), não por redesenho.

## Catálogo (id, espaços, o que acontece)

| id | Espaços | Detalhe único |
|---|---|---|
| `kitinete` | 1 | cama em jirau, geladeirinha-escrivaninha, tênis único na escada |
| `apto` | 2 | poltrona virada para a TV; de noite a imagem de teste e o morador dormindo |
| `familia` | 5 | cozinha, mesa e TV; panela com tampa pulando; de noite o assalto à geladeira aberta |
| `apto_grande` | 4×2 andares | beliche e cama de casal em cima, sala embaixo, escada interna, robô aspirador desviando da meia |
| `padaria` | 4 | forno de brasa, bandeja queimada que fumega em qualquer fase, portão à noite |
| `loja` | 2 | banca e chaveiro, mesmas manchetes, gato sobre a edição de ontem |
| `escritorio` | 3 | impressora que não para, gráfico que sempre melhora no fim, protetor de tela quicando à noite |
| `central` | 3 | guichê com carimbo, tubo pneumático com cápsula de moedas, cofre, senha que não passa de um |
| `mercado` | 4×2 andares | salão com freezer e caixa, estoque em cima com caixas; gato assume à noite |
| `lobby` | 6 | porta de vidro para a rua, elevador que abre e fecha, caixas de correio, mural, porteiro que cochila |
| `verde` | 3 | **sem parede de fundo** (pixels transparentes); árvore, banco, canteiro, laguinho com pato no nível 2, vaga-lumes |
| `gerador`, `baterias` | 4, 3 | subsolo frio: pistões, medidor, células com barra de carga, faísca no transformador |
| `faztudo`, `lavanderia`, `seguranca`, `creche` | 2, 2, 3, 4 | serviços: martelo, tambores girando e meia fugitiva, monitores (a quarta câmera mostra o gato), torre de blocos que balança |
| `obra1`…`obra6`, `obra12`, `obra_alta` | 1–6, 12, 4×2 | obras por tamanho; `obra12` é o esqueleto de um andar inteiro; porta no prumo a um metro do chão nas largas |

Pedreiros: anônimos (capacete, colete, ofício). Nada de nome, fala ou mania.

## Como acrescentar uma sala

1. Crie `tools/sprites/salas/NN-nome.js` (os arquivos são concatenados em ordem com `engine.js` e `scenes.js`, tudo em escopo global).
2. Registre com `sala({ id, label, cells, floors?, group, mode, note, draw(c, f, fase, nivel) })`. `mode` escolhe a luz: `com` (acesa de dia), `res` (acesa ao entardecer e de noite), `sub`, `lob`, `out`.
3. Desenhe em `c.b` (um `Buf`). Ajudas em `00-base.js`: `wall`, `floor`, `win` (janela com céu por fase), `trim`/`bulb`/`plant`/`picture` (acabamento por nível), `pessoa`/`anda` (gente), `deitado`, `cadeira`, `grade` (portão), `andar` (meia sala em salas de 2 andares). Luzes: `c.lamp(x, y, r1, r2, cor)` só acende se a sala estiver acesa na fase; `c.lights.push` acende sempre.
4. Pose nova: `P.nome = (f) => ({...})` (ver `P.carry`, `P.stamp`...). `npm run sprites` e confira em `docs/arte/conferencia.html`.

## Integração no protótipo (feita neste PR)

- `src/render/sprites.js` carrega `sprites/atlas.json` e as folhas; se uma sala não existe ou ainda não carregou, cai no gerador antigo (nunca fica sem sprite). `roomSprite(tipo, estado, fase, quadro, espaços, nível, andares)`.
- `building.js` desenha o sprite com o tamanho exato (sem cortar nem espelhar), usa `obra12` para o andar em construção e pinta o céu atrás da área verde.
- `balance.json`: `familiar` passa a usar a arte `familia` e o lobby passa a 6 espaços (como na UI v2).

## Pendências para outros pilares

- **P2:** o jogo ainda não tem `kitinete`, `loja` (2), `escritorio`, `central`, `lobby` de 6, serviços e subsolo como tipos de sala; basta criar a entrada em `balance.json` com `art` = id da tabela. Salas de 2 andares (`mercado`, `apto_grande`) precisam ocupar dois andares na grade; o sprite já vem inteiro (88 px) e o `building.js` só precisa desenhá-lo a partir do andar de baixo. Nível de reforma: passar `r.level` (0 a 2) já troca a arte.
- **P6:** os loops têm gatilhos claros para som (tampa da panela, guichê carimbando, elevador abrindo, impressora).
- Escala de pessoa: uma só (corpo de ~23 px). Crianças aparecem sentadas; se a direção quiser crianças menores, é um esqueleto novo no motor.


## Arte v2 (variações, adereços e cenário)

- Cada sala é desenhada 4 vezes (variantes). Linha da folha: `((variante*3)+fase)*3+nível`. `atlas.json` traz `variantes` por sala. O jogo escolhe a variante por hash do `room.id`, sem repetir a da vizinha do mesmo tipo.
- `tools/sprites/salas/05-variacao.js`: espelhamento, paleta de móveis e paredes, moradores diferentes, adereços só em espaço livre de todos os quadros, sombras de teto e quina. Determinístico (duas gerações dão os mesmos pixels).
- `60-rua.js`: folhas `rua` (poste, ipê, banco, carros, lixeira, vira-lata) e `passantes`.
- Nível visual: `visualLevel(level)` em `src/render/sprites.js` (1 = básica, 2 a 5 = arrumada, 6+ = refinada).
- `src/render/luz.js` (fases contínuas, atraso por sala) e `src/render/cenario.js` (céu, cidade, rua, fachada, telhado).
- Capturas: `PW_DIR=<pasta com playwright-core> node tools/captura/capturar.mjs <saída>` com `npm run dev -- --port 5199`.
