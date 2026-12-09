import { defineConfig } from 'vite';

// base relativo: o build funciona em qualquer subpasta (GitHub Pages, itch.io etc.).
export default defineConfig({
  base: './',
  test: { environment: 'node', include: ['test/**/*.test.js'] },
});
