# Continuidade: leia primeiro

Este diretório existe para que outro assistente (por exemplo o ChatGPT, com acesso ao repositório) assuma o trabalho do **Grande Prédio** sem perder contexto, caso o Claude fique sem limite de uso. Tudo está em português do Brasil, e o jogo também.

**Ordem de leitura (10 minutos):**

1. [01-visao-e-decisoes.md](01-visao-e-decisoes.md): o que é o jogo e o que o dono aprovou e rejeitou.
2. [02-arquitetura.md](02-arquitetura.md): mapa de pastas, módulos e contratos.
3. [03-estado-atual.md](03-estado-atual.md): o que está na `main`, o que está em PR aberto, ordem de merge.
4. [04-como-trabalhar.md](04-como-trabalhar.md): rodar, testar, gerar sprites, publicar, convenção de PR, armadilhas.
5. [05-preferencias-do-usuario.md](05-preferencias-do-usuario.md): como o dono quer ser tratado.
6. [06-proximos-passos.md](06-proximos-passos.md): backlog ordenado com critérios de aceite.

Spec executável (fonte de verdade da implementação, IDs I1-I5, S1-S8, A1-A4): [especificacao.md](especificacao.md).

## Regras de ouro (resumo)

- Repositório: `Jerezincoc/grande-predio`. Dono: jeremias (GitHub `Jerezincoc`).
- Nunca trabalhe direto na `main`. Um PR pequeno por assunto, com `npm test` e `npm run build` verdes.
- Mostre o visual ao dono antes de propagar para outras salas.
- Números de economia só em `src/data/balance.json`. Lógica em `src/core` não toca DOM.
- Antes de começar qualquer coisa, abra a lista de PRs no GitHub: o [03-estado-atual.md](03-estado-atual.md) é uma foto e envelhece rápido.

> Foto tirada em 2026-12-09. Se a lista de PRs do GitHub divergir deste texto, vale o GitHub; corrija os documentos.
