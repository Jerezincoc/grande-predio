# 01. Visão e decisões

## O jogo
**Grande Prédio** é um idle/tycoon de navegador (PC e celular). O jogador faz crescer um **prédio modernista de uso misto, comercial e residencial, numa cidade grande**, visto em **corte aberto** (casa de boneca): dá para ver a vida dentro de cada sala. Clima: **cômico, hipnotizante, levemente fofo, aconchegante**.

Frase-guia interna (não vai para a tela): "Cada janela acesa é alguém que chegou em casa."

## Mecânicas de identidade
- **Ciclo dia/noite é mecânica**: comércio rende de dia; funcionários vão embora ou moram lá; janelas trocam de dono. Fases e luz em [direcao-criativa/luz.md](../direcao-criativa/luz.md).
- **Grade de 12 espaços por andar**, salas de 2 a 8 espaços (`cells`), algumas com mais de um andar (`height`; o mercado é 4×2).
- **Central de Cobrança** (coleta automática com capacidade e níveis), **moradores com nível** que desbloqueiam salas, **elevador** como obra no núcleo (fora das 12 vagas), **subsolo B1-B3** com energia, água, lixo e comida.
- Economia em camadas: reformas (nível 1-10), estrelas, buffs/debuffs, salas de produção, sinergias. Detalhes em [economia/README.md](../economia/README.md).
- Gemas só por **missões** (nada de gema por tempo ou renda): [missoes/gemas.md](../missoes/gemas.md).

## O que o dono APROVOU
- Pixel art **autoral**, gerada por código (`tools/sprites`), como arte final. PNG exportado em `public/sprites`.
- Prédio em **corte aberto**, fachada modernista como moldura (lajes, brise, cobogó).
- Humor **só no ambiente** (objetos, bichos, detalhes narrativos como a meia no duplex ou a bandeja queimada), não em textos piadistas.
- Tudo em **pt-BR**. PC e celular. Sem prazo: pode revisar e refazer.
- PRs pequenos. Sem ranking na v1.

## O que o dono REJEITOU (não repita)
- **Pedreiros com personalidade, nome ou piada**: são **anônimos e neutros**.
- **Visual genérico de IA**: gradientes suaves, sprites "limpos demais", contorno e ruído uniformes, paleta sem intenção. Use máscaras autorais, silhueta irregular, textura limitada pela luz. Lista de armadilhas em [arte/README.md](../arte/README.md) e em [direcao-criativa/README.md](../direcao-criativa/README.md).
- Fachada fechada (sem ver o interior).
- Escala não inteira de pixel (borra a arte).

## Onde está a visão completa
[docs/direcao-criativa/README.md](../direcao-criativa/README.md) (v4 vigente), opções antigas em [arquivo-v1-opcoes.md](../direcao-criativa/arquivo-v1-opcoes.md), moodboard em [moodboard/index.html](../direcao-criativa/moodboard/index.html). Design de interface: [ui/README.md](../ui/README.md) e mockups em [ui/mockups/index.html](../ui/mockups/index.html).
