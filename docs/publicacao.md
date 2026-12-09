# Publicação e PWA

- **Deploy**: `.github/workflows/pages.yml` roda testes, `npm run build` e publica `dist/` no GitHub Pages a cada push na `main`.
  URL: https://jerezincoc.github.io/grande-predio/
- **Ativar uma vez**: no repositório, Settings > Pages > Build and deployment > Source: **GitHub Actions**.
- **Base path**: `base: './'` no `vite.config.js`; o mesmo build roda em qualquer subpasta.
- **PWA**: `public/manifest.webmanifest` + `pwa/sw.js` (o plugin em `vite.config.js` gera `dist/sw.js` com a lista de arquivos e um hash; cada build troca o cache). Cache primeiro, funciona offline. Só registra no build (`import.meta.env.PROD`).
- **Ícones**: `npm run icons` (tools/sprites/icones.mjs, mesmo motor de pixel art) gera `public/icons/*`.
- **Orientação**: `"orientation": "any"`; o layout é responsivo e vale em retrato e paisagem.
