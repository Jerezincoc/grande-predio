# Grade, paleta e guia de luz

**Grade**: tile 16×16; personagens ~26×32 no buffer do gerador (corpo de 12 a 20 px); sala 64×40 px; escala de exibição só inteira (6x no moodboard).

**Paleta base** (rampas de 3 tons): concreto `#CDBFA8/#A8997F/#6D6354`, tinta `#2B2024`, terracota `#C8664A`, azul-azulejo `#4F7FA0`, verde `#5F8A6A`, âmbar de luz `#FFD36B`, creme `#F3E2C4`. Pele em 4 rampas (`SK` em `engine.js`).

**Luz**: `light(buf, luzes, corAmbiente, forçaAmbiente)`. Cada luz tem centro, raio interno (cheio), raio externo (some) e cor; entre os raios usa dithering Bayer 4×4. Fora das luzes, a cor vira uma mistura com a cor ambiente (dia: ~0.04, noite: ~0.34 com ambiente `#2A2440`). Janela comercial acende creme, moradia acende âmbar.

**Contorno**: automático, cor escura do pixel vizinho (mistura 62% com `#1C1218`), só na silhueta de personagens.
