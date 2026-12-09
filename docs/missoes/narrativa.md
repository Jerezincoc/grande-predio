# Narrativa leve por ambiente

A direção criativa (P0) decidiu: **sem personagens com nome, sem fala de operário, humor só no ambiente**. A narrativa daqui respeita isso. O prédio não conta uma história com protagonista; ele acumula **detalhes** que o jogador percebe, e o mural do hall anuncia cada missão como um aviso institucional, seco, de pé no lugar.

## A voz do mural

Todo texto de missão é um **aviso colado no mural**. Regras:

1. Frases curtas, no presente, no tom de quem anota o óbvio (ex.: "Térreo vazio. Alguém precisa começar.").
2. A graça vem de um detalhe concreto do ambiente, nunca de uma frase de efeito: a padaria que só tem pão de queijo às 16h, a porta instalada no prumo a um metro do chão, o aviso "volto já" num elevador que ainda não existe.
3. Ninguém fala. Não há "o porteiro disse", nem fala de morador ou operário. Operários seguem anônimos (capacete, colete, animação).
4. Sem estereótipo regional, de gênero, de classe ou de profissão. O humor é da situação e dos objetos, como em Tati e nas gags de fundo de Kairosoft (ver `referencias.md`).
5. Instrução clara vem primeiro; a piada não pode atrapalhar o que fazer (principalmente no tutorial).
6. Máximo de ~80 caracteres de texto de missão; título de até 3 palavras.
7. Tudo em português do Brasil, com acentos, sem anglicismos desnecessários.

## Detalhes de ambiente: a recompensa que não é moeda

Marcos e missões escolhidas liberam um **detalhe** gratuito no cenário, uma mudança pequena e visível que o jogador descobre olhando. Eles são o fio narrativo: quem acompanha vê o prédio ganhar vida; quem não acompanha não perde nada. `dados/ambientes.exemplo.json` lista cada ambiente com o que ele tem de fixo, como fica vazio, como fica à noite e a sequência de detalhes.

| Ambiente | Primeiro detalhe | Último detalhe da sequência |
|---|---|---|
| Hall e térreo | placa "Obra aberta. Entrada pela esquerda." | fita de inauguração cortada pela metade |
| Apartamento | capacetes de cores na janela do alojamento | (a vida de casa já está nas animações) |
| Loja e padaria | só pão de queijo às 16h (achado) | |
| Escritório | planta de mesa em cada mesa | |
| Café | bandeja queimada fumegando sem ninguém olhar | |
| Alojamento e descanso | capacete sobre o rosto de quem dorme (anônimo) | |
| Elevador | aviso "volto já" num elevador que não existe | aviso retirado, marca da fita fica |
| Casa de máquinas | primeira lâmpada amarela | duto que respira vapor |
| Central de Cobrança | painel travado no número 12 | carimbo perdido reaparece |
| Área verde e lobby | planta mais velha ocupa o banco | |
| Cobertura e topo | letreiro maior, antena nervosa, gato dormindo | constelação de janelas à noite |

## A narrativa do dia e da noite

O ciclo é o grande contador de histórias, sem texto: de dia o comércio trabalha e os apartamentos ficam quase vazios; ao entardecer os operários vão embora e as janelas acendem uma por uma; à noite ficam as cenas de casa. As missões do canto Ciclo só pedem que o jogador **olhe**: "Primeira noite", "Casa cheia", "Noite longa". A recompensa é ver o prédio respirar.

## Achados

Quatro missões ocultas (1 gema cada) premiam quem olha o canto da tela: o pão de queijo às 16h, a porta no prumo a um metro do chão, o bilhete no vaso morto, o gato comendo a ponta da pizza do morador que dorme. São exemplos do que P4 pode animar; nenhum é necessário.

## Para P4 e P6

- P4: cada detalhe é um sprite ou uma troca de estado; cada ambiente precisa de estado vazio e de noite.
- P6: o painel travado em 12, o duto que respira e o ronco do gerador pedem som discreto; a missão concluída deve soar curta e não repetir.
