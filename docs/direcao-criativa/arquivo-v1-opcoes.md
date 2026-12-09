# Grande Prédio — Direção criativa (P0)

## 1. Ideia central
**O prédio é o personagem.** Você não gerencia uma cidade abstrata: você cuida de um prédio que cresce para cima, andar por andar, e cada andar é um cantinho aconchegante com gente esquisita fazendo algo engraçado. O dinheiro entra num ritmo constante, quase como uma respiração, e o jogador fica olhando o prédio "funcionar" (hipnótico) e rindo das cenas pequenas (cômico) num lugar em que dá vontade de morar (fofo/aconchegante).

Frase-guia interna (não é slogan, não vai pra tela): *"Um prédio que parece estar sempre acontecendo alguma coisa gostosa."*

## 2. Tom
- **Cômico**: humor de observação, de situação pequena (vizinho que treina trombone, gato que mora em três andares ao mesmo tempo). Nada de piada pronta nem meme datado. Texto curto, em pt-BR natural.
- **Hipnotizante**: loops curtos e previsíveis (moedinhas subindo, luzes acendendo em onda, elevador subindo e descendo). O ritmo é o produto.
- **Levemente fofo**: fofura nos detalhes (bichinhos, plantas, objetos com carinha discreta), não em tudo. Sem açúcar demais.
- **Aconchegante**: luz quente, noite com janelas acesas, texturas de coisa feita à mão.

## 3. Regras de pixel art
1. Arte autoral em PNG, desenhada à mão em grade fixa. Sem filtro de "pixelizar" imagem de IA.
2. Tile base 16×16; personagens 16×24; andares com 96×48 px (escala inteira 2x, 3x, 4x apenas; nunca escala fracionária).
3. Paleta fechada de 24 a 32 cores no jogo inteiro, em rampas de 3 a 4 tons com **sombra puxada para o quente** (marrom/vinho) e luz puxada para o amarelo, nunca preto puro nem cinza puro.
4. Contorno colorido (tom escuro da própria cor), não preto. Contorno só na silhueta externa; interior sem contorno para a imagem respirar.
5. Sem anti-aliasing, sem rotação de sprite, sem blur, sem gradiente suave. Gradiente só por dithering raro e intencional.
6. Silhueta legível a 1x. Cada morador se reconhece só pela forma.
7. Animação em 2 a 4 quadros, 6 a 8 fps, com "squash" curto. Tudo em loop que não cansa.
8. Uma fonte de luz por cena: o abajur/janela. Janela acesa sempre mais clara que o resto.
9. Câmera lateral fixa mostrando a fachada em corte; rolagem vertical suave para subir.

## 4. Paleta mãe (comum às 3 opções, ajustada em cada uma)
Uma dominante quente, um apoio frio e um destaque. Cada opção abaixo define as suas. Regras: texto sempre claro sobre escuro (contraste mínimo 4.5:1), destaque reservado para dinheiro e ação principal.

## 5. Três opções de identidade (escolher uma)
Ver `moodboard.html` (esboços em pixel).

### A · Condomínio Vivo
- **Ideia**: fachada de prédio de bairro brasileiro à noite: azulejo, grade, varal, parabólica, caixa d'água no topo, portão com porteiro.
- **Referência real**: prédios de bairro de SP/Rio/Recife; azulejaria portuguesa e de banheiro dos anos 70; novelas de vizinhança.
- **Paleta**: tinta-noite `#2F2226` (dominante), terracota `#C8664A`, verde-azulejo `#6FB8A8`, amarelo-lâmpada `#FFD36B` (destaque/dinheiro), creme `#F3E2C4`, vinho `#8A3F33`.
- **Humor**: vizinhos com manias, aviso no elevador, síndico dramático.
- **Prós**: identidade brasileira forte, impossível de confundir com outro idle; humor vem de graça.
- **Contra**: pode ficar "caricatura" se o texto escorregar para estereótipo; precisa de cuidado cultural.

### B · Maquete de Papelão
- **Ideia**: tudo é uma maquete de caixa de sapato sobre uma mesa, com abajur ao lado; andares abertos como casa de boneca; fita crepe, grampos, canetinha.
- **Referência**: stop-motion (Aardman, Wes Anderson em miniatura), casa de boneca, maquetes de arquitetura.
- **Paleta**: madeira da mesa `#6B4F38` (dominante), papelão `#C9A26B`, creme `#F0E2C0`, tomate `#D9482F` (destaque), luz `#FFCF7A`, sombra `#3E2D20`.
- **Humor**: "defeitos" de feito à mão (andar torto, cola aparecendo), mão do jogador entrando em cena.
- **Prós**: aconchego máximo, fácil de manter coerente, o crescimento vira "colar mais uma caixa".
- **Contra**: menos cidade, mais brinquedo; pode soar parecido com jogos de papercraft.

### C · Prédio de Corda
- **Ideia**: brinquedo de lata com chave de dar corda; engrenagens, molas, tique-taque marcando o ritmo do dinheiro.
- **Referência**: brinquedos de lata dos anos 50, relógios cuco, caixas de música.
- **Paleta**: verde-garrafa `#173C33` (dominante), verde-prédio `#1F5A4A`, latão `#C89B3C`, rosa-chiclete `#F08AA6` (destaque), creme `#F6ECD2`, sombra `#0E211C`.
- **Humor**: o brinquedo "engasga", dá corda demais, trava e destrava.
- **Prós**: é o mais hipnotizante (movimento mecânico e som de tique-taque casam com idle).
- **Contra**: menos aconchego humano, mais objeto; risco de ficar frio sem moradores.

**Recomendação**: **A**, com uma pitada do **B** (a luz de abajur e texturas de papel nos menus). É a única que carrega ponto de vista cultural próprio e dá gente, não só objeto, para o humor. Se o usuário quiser mais fofo e menos urbano, B.

## 6. Referências (para inspiração de sensação, não de cópia)
- Games: Monument Valley (calma vertical), Dorfromantik e Unpacking (aconchego e satisfação), Kairosoft (tycoon pixel), Mini Metro (ritmo hipnótico), Wattam e Untitled Goose Game (humor discreto).
- Fora de games: stop-motion de maquete, prédios de bairro brasileiro, azulejaria, brinquedos de lata, ilustração de livro infantil de coletivos brasileiros.
- Verificar licença antes de qualquer uso: nada é copiado, só estudado.

## 7. Lista de proibidos
- Gradiente roxo-azul, neon sobre preto, brilho/glow genérico.
- Sprites gerados por IA ou pixelados por filtro; "pixel art" com mistura de resoluções.
- Emoji como ícone; clipart de flor/folha/onda; slogan na tela.
- Sombras grandes e borradas; vidro fosco sem motivo; cantos todos arredondados iguais.
- Preto puro e cinza puro; contorno preto grosso em tudo.
- Cidade genérica de arranha-céu de vidro e prédios cinza.
- Humor por estereótipo (regional, de gênero, de classe) ou de meme datado.
- Pop-ups de anúncio, contagem de pressão ("só hoje!") e rankings (fora da v1).
- Animação sem função, sem duração curta ou sem opção de desligar (inclui tremor de tela).
- Troque o nome do jogo por outro: se a arte ainda serve, está genérica e deve ser refeita.

## 8. Tipografia (proposta)
No máximo 2 fontes livres, boas em pt-BR (acentos): uma **pixel** legível para números e HUD (ex.: Pixelify Sans / Silkscreen, OFL) e uma **serifada humanista** para textos longos e falas (ex.: Fraunces ou Young Serif, OFL). Números do dinheiro sempre tabulares.

## 9. Próximos passos
1. Usuário escolhe A, B, C (ou mistura).
2. P4 transforma em guia de arte e primeira folha de sprites; P1 em UI; P6 em direção de som.
3. Entrega em PR no repo `Jerezincoc/grande-predio` (pasta `docs/direcao-criativa/`) após escolha.
