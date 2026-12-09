import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Gera dist/sw.js a partir de pwa/sw.js: lista de arquivos do build + hash do conteúdo como versão do cache.
function pwa() {
  let outDir = 'dist';
  return {
    name: 'grande-predio-pwa',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
      const rel = walk(outDir).map((f) => path.relative(outDir, f).split(path.sep).join('/')).filter((f) => f !== 'sw.js').sort();
      const hash = crypto.createHash('sha1');
      for (const f of rel) hash.update(f).update(fs.readFileSync(path.join(outDir, f)));
      const lista = ['./', ...rel].map((f) => (f === './' ? f : `./${f}`));
      const src = fs.readFileSync(path.resolve(path.dirname(outDir), 'pwa/sw.js'), 'utf8')
        .replace('__VERSAO__', hash.digest('hex').slice(0, 10))
        .replace('__ARQUIVOS__', JSON.stringify(lista));
      fs.writeFileSync(path.join(outDir, 'sw.js'), src);
    },
  };
}

// base relativo: o build funciona em qualquer subpasta (GitHub Pages, itch.io etc.).
export default defineConfig({
  base: './',
  plugins: [pwa()],
  test: { environment: 'node', include: ['test/**/*.test.js'] },
});
