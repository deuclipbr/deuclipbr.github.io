import { build } from 'esbuild';
import { createRequire } from 'node:module';
const opentype = createRequire(import.meta.url).resolve('opentype.js/dist/opentype.module.js');
await build({ entryPoints: ['logo/logo.js'], bundle: true, minify: true, format: 'iife', globalName: 'Cena',
  loader: { '.ttf': 'binary' }, outfile: 'out/logo/logo.js', logLevel: 'warning',
  plugins: [{ name: 'opentype-local', setup(b) { b.onResolve({ filter: /^https:.*opentype/ }, () => ({ path: opentype })); } }] });
