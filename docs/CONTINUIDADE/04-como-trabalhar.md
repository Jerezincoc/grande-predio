# 04. Como trabalhar

## Rodar e testar
```
npm install
npm run dev -- --port 5199     # ?speed=15 acelera o tempo
npm test                       # Vitest
npm run build                  # o CI roda test + build em todo PR
npm run sprites                # regenera public/sprites (atlas.json/atlas.js)
npm run icons                  # regenera ícones do PWA
```
Teste visual: playwright-core + Google Chrome contra o `vite` local, usando `window.__jogo` para ler/forçar estado. Faça capturas em 320, 390 e ~1280 px e mostre ao dono.

## Publicar
`.github/workflows/pages.yml` roda testes e publica `dist/` no Pages a cada push na `main`. URL: https://jerezincoc.github.io/grande-predio/. Detalhes em [../publicacao.md](../publicacao.md).

## Gerar sprites
Edite `tools/sprites/salas/*.js` (00-base, 10-moradia, 20-comercio, 30-lobby-verde, 40-subsolo-servicos, 50-obra), rode `npm run sprites` e confira em [../arte/conferencia.html](../arte/conferencia.html). Um PR regenera o atlas por vez, para não conflitar PNGs. Guia: [../arte/README.md](../arte/README.md).

## Convenção de branch e PR
- Branches: `feat/…`, `fix/…`, `docs/…`, `chore/…`. Um assunto por PR, pequeno.
- Descrição: o que mudou, como testar, capturas quando for visual, o que ficou de fora.
- Checklist de revisão: `npm test` e `npm run build` verdes; nenhum número de economia fora de `balance.json`; `core` sem DOM; save migra sem perder caixa, salas, estoque e fila; escala inteira; 320 px sem corte; teclado e movimento reduzido funcionam; texto em pt-BR; sem humor em pedreiros.

## Armadilhas já encontradas
1. **PRs empilhados que não chegam à `main`.** Quando o PR B tem como base a branch do PR A e o A é mesclado antes, o B cai na branch antiga e a `main` não recebe nada. Aconteceu com #13 (UX), #20 (persistência) e #21 (anéis); por isso existe o PR único de integração #30. Antes de mesclar, **retarget a base para `main`**; depois de mesclar, confira que o commit está na `main` (`git branch -r --contains <sha>`).
2. **Conflitos em `src/main.js`, `sheet.js`, `save.js`, `balance.json`**: vários PRs mexem neles. Mescle em ordem de dependência e rebase um por vez. `main.js` pertence à tarefa S8.
3. **Versão do save:** dois PRs que sobem `SAVE_VERSION` colidem. Numere a migração só no momento do rebase.
4. **Tutorial pode travar** (beco sem saída com a Central ou a Banca): sempre rode o teste de tutorial ao mexer em grade, custos ou unlocks.
5. **Clone raso:** o proxy limita clones concorrentes; use `--depth 1` e busque só o que precisa.
6. Estado de PR muda sozinho: leia a lista do GitHub, não este texto.
