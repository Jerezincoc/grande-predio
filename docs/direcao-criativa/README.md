# Grande Prédio — Direção criativa v4 (corte, salas em detalhe)

> Decisão do usuário: o jogo é um **prédio modernista de uso misto (comércio + moradia) numa cidade grande**, com **ciclo de dia e noite** como mecânica. Isso une a opção A (vida de bairro, gente com mania) com a luz de abajur da B. As opções anteriores ficam arquivadas em `arquivo-v1-opcoes.md`.

## 1. Ideia central
**Um prédio que vive em dois turnos.** De dia ele é loja, escritório e padaria; à noite é casa. Quem trabalha de dia vai embora ou sobe para morar, e as janelas trocam de dono. O jogador vê esse revezamento como uma respiração lenta: o dinheiro do dia vira o conforto da noite, e vice-versa. Hipnótico pelo ritmo, cômico pelas pessoas, aconchegante pela luz de janela.

Frase-guia interna (não vai pra tela): *"Cada janela acesa é alguém que chegou em casa."*

## 1b. Visão do jogo: prédio em corte (correção do usuário)
O prédio **não é uma fachada fechada**: é um **corte aberto**, como casa de boneca, onde se vê a vida dentro de cada sala. A fachada modernista vira **moldura**: lajes de concreto entre os andares, brise-soleil como aba sobre cada sala, cobogó no topo e nas bordas, caixa d'água e antena no teto. Cada andar tem 3 salas e um **núcleo vertical** (elevador e escada) na lateral esquerda, com a cabine subindo e descendo.

Regras do corte:
1. **Densidade de vida**: cada sala tem móveis próprios e pelo menos uma pessoa ou bicho com uma ação em loop (digitar, assar pão, assistir TV, dormir com "z", correr na esteira, lavar roupa).
2. **Leitura a 1x**: a função da sala se reconhece pela silhueta dos móveis e pela cor da luz (creme para comércio, âmbar para moradia).
3. **Variação**: no máximo 2 salas iguais seguidas; plantas, gato, objeto fora do lugar para dar mania a cada uma.
4. **Estado vazio também conta**: sala sem gente mostra móveis, luz apagada ou meia-luz, e algum detalhe vivo (cortina, relógio, gato).
5. **Ordem dos andares**: moradia nos andares altos (sossego), escritórios no meio, comércio perto do térreo, lobby e lojas abertas no térreo; subsolo (energia, máquinas) abaixo do corte, em tom mais frio.
6. **Não copiar jogos existentes**: a leitura em corte e a densidade vêm de um gênero conhecido; a nossa identidade é a arquitetura modernista brasileira, a paleta quente de concreto e cobogó e o ciclo dia e noite.

## 2. Referência de arquitetura (o que torna isso único)
Modernismo brasileiro de uso misto: **Copan** (SP), **Edifício JK** (BH), pilotis e térreo comercial aberto, **brise-soleil** nas fachadas, **cobogó**, marquises, painéis de azulejo no estilo de **Athos Bulcão**, caixa d'água no topo, lajes em concreto aparente. Evitar vidro espelhado e visual corporativo genérico.

## 3. Ciclo de dia e noite (estados visuais e de jogo)
| Estado | Céu e luz | Comercial (térreo e baixos) | Residencial (altos) | Gente |
|---|---|---|---|---|
| **Dia** | azul-esverdeado claro, sombra curta | lojas abertas, salas claras, pessoas trabalhando | salas escuras e vazias (moradores fora), só gato e detalhes | funcionários entram, clientes passam |
| **Entardecer** | laranja-queimado, sombras compridas | fecha, tela "encerrando" | começam a acender, uma por uma | funcionários saem; parte sobe de elevador |
| **Noite** | azul-tinta `#1F2036`, estrelas, vinheta leve | apagado, grade baixa, só vitrine com luz fraca | janelas âmbar, cenas de casa (TV, panela, gato) | moradores no andar, luz de poste na calçada |

Regras de luz: uma fonte por janela, cor âmbar `#FFD36B` para janelas moradas e creme `#FFF0C4` para as comerciais; transição do ciclo em 6 a 10 s com fade por dithering, não por gradiente suave. Há opção de fixar dia ou noite (acessibilidade e foco).

## 4. Tom
- **Cômico**: humor de observação do prédio (síndico, aviso no elevador, padaria que só tem pão de queijo às 16h). Texto curto em pt-BR, sem estereótipo regional ou social.
- **Hipnotizante**: loops curtos e a virada dia/noite como pulso. Moedinhas de dia, luzinhas de noite.
- **Levemente fofo**: detalhes (gato do porteiro, planta de varanda, pombo no letreiro), sem açúcar.
- **Aconchegante**: luz quente de janela contra o azul da noite, texturas de concreto e azulejo.

## 5. Paleta (uma dominante, uma de apoio, um destaque)
- **Dominante**: concreto quente `#CDBFA8` (sombra `#A8997F`) e tinta-noite `#2B2024`.
- **Apoio**: terracota de cobogó `#C8664A`, azul-azulejo `#4F7FA0`, verde-planta `#5F8A6A`.
- **Destaque**: âmbar de janela `#FFD36B` (reservado para luz, dinheiro e ação principal).
- Creme `#F3E2C4` para texto e janelas comerciais. Texto sempre claro sobre escuro (contraste mínimo 4.5:1). Sombra puxada para o quente, nunca preto puro.

## 6. Regras de pixel art
1. Arte autoral em PNG, desenhada à mão em grade fixa; sem imagem de IA pixelada por filtro.
2. Tile 16×16; personagens 16×24; andares com 96×48 px; escala só inteira (2x, 3x, 4x).
3. Paleta fechada de 28 a 36 cores (mais cores que antes por causa de dia e noite), em rampas de 3 a 4 tons. Cada estado de luz é uma **troca de rampa** da mesma arte (paleta swap), não arte redesenhada.
4. Contorno colorido (tom escuro da própria cor), só na silhueta externa.
5. Sem anti-aliasing, rotação de sprite, blur ou gradiente suave.
6. Silhueta legível a 1x: cada morador e cada loja se reconhece pela forma.
7. Animação em 2 a 4 quadros, 6 a 8 fps, em loop que não cansa.
8. Câmera lateral fixa em corte de fachada; rolagem vertical para subir.

## 7. Operários (pedreiros): anônimos
Decisão do usuário: **sem personalidade individual**. Nada de nome, fala, mania ou arquétipo. São trabalhadores anônimos: capacete (cores variadas só para a silhueta), colete laranja, uniforme e animação de trabalho (caminhar, rebocar, medir, carregar). O humor fica no **ambiente** (ex.: a porta instalada perfeitamente no prumo, só que a um metro do chão) e não nos operários. Ciclo: de dia trabalham, ao entardecer vão embora, à noite o andaime fica vazio com a lâmpada acesa.

## 7b. Humor dos ambientes (referências)
Humor de situação, sem frase de efeito: gags de fundo que ninguém no jogo comenta, como em *Playtime* de Jacques Tati (prédio modernista, vida nos cantos da cena); eventos secos e absurdos de Kairosoft; microcenas absurdas e comprometidas de WarioWare; defeito concreto e repetição de Chaves e Chapolin, aplicados aos **objetos e salas**, não a personagens fixos. Exemplos já no moodboard: bandeja queimada fumegando no forno sem ninguém olhar; gato comendo a ponta da pizza do morador que dorme; vaso morto com bilhete.

## 7c. Arte: sprites gerados por código (decisão final)
O usuário aprovou os sprites por código como **arte final**. O fluxo de arte é, portanto, um **gerador de sprites versionado neste repositório**, não pixel art feita à mão em editor.
- **Onde fica**: `tools/sprites/engine.js` (motor: buffer de pixels, linhas, contorno colorido automático, iluminação com dithering, esqueleto de personagem com poses) e `tools/sprites/scenes.js` (salas, objetos e animações). A página `docs/direcao-criativa/moodboard/index.html` os usa e serve de visualizador.
- **Regras que o gerador deve manter**: grade fixa e escala inteira; paleta fechada por rampas (3 a 4 tons, sombra quente); contorno com a cor escura do próprio tom; sem anti-aliasing; luz por troca de rampa e dithering Bayer 4×4 (ver `luz.md`); animação em 4 quadros.
- **Novas salas e personagens**: adicionar uma função de sala em `scenes.js` (ou arquivo novo em `tools/sprites/`) e uma pose em `P` quando for animação nova. Cada sala precisa de objetos próprios e uma pequena narrativa de ambiente.
- **Do gerador ao jogo**: um script de build (a criar no pilar P4) renderiza os quadros em PNG/spritesheet com os mesmos algoritmos, para o jogo carregar como arte em PNG; o gerador permanece a fonte de verdade.
- **Operários** seguem anônimos (item 7).

## 8. Lista de proibidos
- Gradiente roxo-azul, neon sobre preto, glow genérico, vidro fosco sem motivo.
- Prédio de vidro espelhado, cidade cinza corporativa, arranha-céu genérico.
- Sprites gerados por IA ou pixelados por filtro; mistura de resoluções.
- Emoji como ícone; clipart de flor, folha ou onda; slogan na tela.
- Sombras grandes e borradas; cantos todos arredondados iguais.
- Preto puro, cinza puro, contorno preto grosso em tudo.
- Humor por estereótipo (regional, de gênero, de classe, de profissão) ou meme datado.
- Pop-ups de anúncio, urgência falsa e ranking (fora da v1).
- Animação sem função ou sem opção de desligar (inclui tremor de tela).
- Teste: trocar o nome do jogo por outro; se a arte ainda serve, está genérica.

## 9. Tipografia (proposta)
Duas fontes livres com acentos do português: uma pixel legível para HUD e números (Pixelify Sans ou Silkscreen, OFL) e uma serifada humanista para falas e textos (Fraunces ou Young Serif, OFL). Números do dinheiro tabulares.

## 10. Referências de sensação
Monument Valley (calma vertical), Unpacking (aconchego em objetos), Kairosoft (tycoon pixel), Mini Metro (ritmo hipnótico), Untitled Goose Game (humor discreto); fora de games: fotografia de Copan e JK à noite, azulejaria de Athos Bulcão, stop-motion de maquete. Só estudar, nunca copiar.

## 11. Próximos passos
1. Usuário valida a identidade, as salas e o fluxo de arte (código como placeholder + arte à mão).
2. P4 evolui o gerador em `tools/sprites/` e a exportação para PNG/spritesheet (fachada em 3 estados de luz, operários anônimos, 3 moradores); P1 desenha a UI na mesma paleta; P6 o som de dia e de noite; P2/P5 ligam o ciclo à economia.
3. Commitar em `docs/direcao-criativa/` do repo `Jerezincoc/grande-predio` via PR depois da validação.
