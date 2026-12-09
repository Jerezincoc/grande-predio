# Feedback visual ("juice", P6 parte 2)

Tudo em pixel inteiro, por cima do prédio, sem mexer no estado do jogo. Escuta os mesmos eventos do áudio (`src/events.js`). Para ver: `npm run dev` e abrir `/docs/juice/conferencia.html` (o jogo real com um botão para cada efeito).

| Efeito | Quando | Detalhe |
|---|---|---|
| Moeda + número subindo | renda que cai direto no caixa (salas atendidas pela Central) a cada ~1,8 s | passa por uma sala de cada vez; o número é o ganho real da sala, com fonte 3×5 própria |
| Luzinha | mesma renda, de noite | brilho de janela, igual ao som |
| Moedas na coleta manual | toque numa sala com estoque | três moedinhas saltam da sala (o número flutuante da coleta continua o do HUD) |
| Balanço do caixa | ganho (sobe 3 px, clareia) e gasto (treme de lado, avermelha) | 3 quadros, `steps()`; sem animação com "reduzir movimento" |
| Tremida de obra | sala ou andar em obra com pedreiro trabalhando | 1 px a ~9 quadros/s, mais poeira cinza que sobe |
| Obra pronta | sala concluída | confete âmbar/terracota/creme, poeira, tranco de tela de 2 px |
| Andar pronto | andar concluído | confete no andar inteiro, tranco de 3 px |
| Virada do dia | mudança de fase | onda de cor em 5 degraus (creme, laranja, azul-noite); à noite as janelas acendem de baixo para cima; de manhã passam 3 passarinhos |

## Economia de bateria e acessibilidade
- `prefers-reduced-motion`: some a tremida, o confete, a poeira e os passarinhos; ficam os números e as luzes.
- Modo econômico do áudio também reduz as partículas (teto 50 em vez de 160, sem passarinho nem poeira).
- `?fx=off` desliga tudo.
- Partículas em lista pequena, sem alocação por quadro além do próprio objeto; canvas já era redesenhado a cada quadro.

## Código
`src/fx/fx.js` (partículas, tremida, onda), `src/fx/glyphs.js` (números em pixel). `drawBuilding` ganhou um gancho `jiggle(tipo, id)`; o céu e a rua passam 8 px da tela para a tremida não mostrar borda.
