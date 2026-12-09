# Direção de áudio (P6)

Tudo é **gerado por código** com WebAudio: nenhum arquivo de som, nada para baixar, nada para licenciar. O som segue a regra da arte: pixel autoral, aconchegante, um pouco bobo. Para ouvir: `npm run dev` e abrir `/docs/audio/conferencia.html` (cada som tem botão; dá para baixar WAV das trilhas).

## 1. Identidade sonora

- **Chiptune com alma de lo-fi.** Ondas de pulso (12%, 25%, 50%), triângulo e seno, sem serrilhado (poucos harmônicos) e passa-baixa suave. Nada de som estridente: o jogo vai ficar aberto horas.
- **Hipnotizante pela repetição.** O baixo e o arpejo nunca param; os acordes voltam a cada 4 compassos e a melodia a cada 8. A variação vem de pequenas coisas (passarinho, grilo, carro ao longe), não de mudar a base.
- **Fofo, não bobo demais.** O humor mora nos sons das salas (micro-ondas apitando, sininho da padaria, criança correndo), sempre curtos. Pedreiros continuam anônimos: eles fazem ruído de obra, nunca voz ou frase.
- **Quem tem som ganha atenção.** Moeda e obra pronta são os sons "de recompensa"; o resto é discreto.

## 2. Trilha por fase do dia

Mesmo esqueleto (baixo, arpejo, colchão, melodia), tom e andamento mudam. A fase só troca no próximo compasso, com o **sino do prédio** na virada.

| Fase | Nome | Tom / andamento | Cor | Bateria |
|---|---|---|---|---|
| Dia (6h–17h) | Manhã de padaria | Dó maior, 92 bpm, reto | arpejo de pulso 25% brilhante, melodia de pulso 12% com vibrato | bumbo, caixa, chimbau |
| Entardecer (17h–19h) | Volta pra casa | Fá, 78 bpm, swing de 20% | piano elétrico (seno + harmônico), acordes com 7ª maior | bumbo e caixa leves |
| Noite (19h–6h) | Janelas acesas | Lá menor, 64 bpm | caixinha de música (seno + parcial 2,76), colchão longo | nenhuma |

Acordes: dia Cmaj7 · Am7 · Fmaj7 · G7; entardecer Fmaj7 · Dm7 · B♭maj7 · C6; noite Am9 · Fmaj7 · Cmaj7 · Em7. A melodia passeia pela pentatônica do tom (nunca erra nota) e fica mais cheia na segunda metade do ciclo de 8 compassos.

**Ambiente por cima:** de dia, passarinhos e carro distante; de noite, grilos. Chegam em um compasso ou outro, ao acaso, para o loop não parecer máquina.

## 3. Sons

Todos em `src/audio/sfx.js`, menos de 1,2 s, e com limite de repetição para não virar metralhadora.

- **Interface.** `ui.click` (toquinho de 20 ms), `ui.open`/`ui.close` (dois degraus subindo/descendo), `ui.erro` (duas notas graves, sem buzina), `ui.ligar`.
- **Coleta / dinheiro.** De dia, a renda soa como `money.moeda`: duas notas de pulso, a segunda uma quinta acima. Moedas em sequência (menos de 2,5 s entre elas) **sobem a pentatônica**, ficando melódicas em vez de repetitivas. De noite não há moeda: a renda é uma *luzinha* (`turno.janela`, um plink agudo bem baixo), igual à regra da UI. `moedaGrande` e `caixa` para coleta grande e Central de Cobrança.
- **Obra.** `comecoObra` (três marteladas e um apito de capacete) ao encomendar; `martelo` em loop leve enquanto houver obra; `serra` ao tocar sala em obra; `obraPronta` (fanfarra de 4 notas) com a música abaixando; `andarPronto` (arpejo subindo duas oitavas); `contratar`.
- **Virada do dia.** Três sinos: `dia` sobe, `entardecer` desce, `noite` desce mais e é mais longo.
- **Salas.** Uma assinatura curta por sala, tocada ao tocar nela pronta. As 17 da economia v0.4:

| Sala | Som | Sala | Som |
|---|---|---|---|
| Kitinete | micro-ondas apita | Faz-tudo | duas marteladas |
| Apartamento | campainha | Lavanderia | máquina girando |
| Casa família | criança correndo (arpejo rápido) | Segurança | rádio (dois bips) |
| Apto grande | acorde calmo | Creche | risadinha |
| Banca | folhear jornal | Gerador | ronco grave |
| Padaria | sininho da porta | Baterias | carregando (subida) |
| Mercado | bip do leitor + caixa | Escritório | teclado |
| Central | duas caixas registradoras | Lobby | ding de elevador |
| Área verde | passarinho | | |

Sala nova sem receita cai num plink genérico. Para dar assinatura própria, é só acrescentar uma entrada em `ROOM` no `sfx.js`.

## 4. Mixagem

Três barras (música, efeitos, ambiente) → compressor → saída. Níveis de referência (pico antes do compressor):

- música: pico 0,3–0,6 ×0,5 da barra; efeitos de interface 0,1–0,2; recompensas até 0,4; ambiente ≤ 0,05;
- **ducking**: obra pronta e andar pronto abaixam a música por 0,5 a 0,9 s, para a recompensa aparecer;
- compressor (limiar −16 dB, razão 4:1) segura picos quando muita coisa soa junto;
- limite de vozes simultâneas: 28 (10 no modo econômico), as que passam do limite são descartadas em vez de estourar o processador.

## 5. Mobile, bateria e silêncio

- **Autoplay:** o `AudioContext` só é criado no primeiro toque, clique ou tecla (e destrava o iOS com um buffer vazio). Antes disso o jogo roda mudo sem erro.
- **Botão "Som: ligado/mudo"** sempre visível no rodapé e tecla **M**. A escolha, os volumes e o modo econômico ficam salvos. Mudo suspende o contexto (gasto zero de bateria).
- **Aba escondida:** o contexto é suspenso e a música para; ao voltar, retoma.
- **Modo econômico** (automático com economia de dados ou ≤ 2 núcleos): menos vozes, sem chimbau, caixa, colchão e ambiente.
- Nada de arquivo de som, então nada de carregar nem de decodificar; a música é agendada um compasso por vez.
- A chave de silêncio do iPhone silencia o jogo (comportamento do sistema, avisado na página de conferência).

## 6. Como funciona no código

```
src/audio/score.js       partitura pura por fase (testável em Node)
src/audio/instruments.js vozes: tone() e noise()
src/audio/music.js       agenda a trilha e o ambiente, compasso a compasso
src/audio/sfx.js         catálogo de efeitos; play('money.moeda')
src/audio/engine.js      contexto, barras, mudo, ciclo de vida
src/audio/wire.js        liga eventos do jogo aos sons
src/events.js            eventos derivados do estado (fase, sala pronta, obra)
```

O núcleo do jogo não sabe de som. `diffState` compara o estado a cada quadro e emite `phase`, `roomDone`, `floorDone`, `buildStart`; `main.js` emite `coins`, `workTick`, `tapRoom` e `uiOpen`. Os feedbacks visuais (P6, parte 2) escutam os mesmos eventos.

## 7. Pendências

- Moradores com nível, estrelas, buffs/debuffs e reformas ainda não têm som próprio (dependem da economia v0.5 entrar).
- Falta decidir se o gerador (subsolo) ganha um zumbido contínuo discreto.
- Ouvir tudo em aparelho real (a conferência foi checada por render offline e por teste de navegador, não por ouvido).
