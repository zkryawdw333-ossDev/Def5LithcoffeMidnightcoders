// Construit le paquet (dist/) et copie la version navigateur dans la démo.
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const entry = 'src/index.js';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

const common = { entryPoints: [entry], bundle: true, minify: true, target: 'es2019', legalComments: 'inline' };

await Promise.all([
  build({ ...common, format: 'esm', outfile: 'dist/index.js' }),
  build({ ...common, format: 'cjs', outfile: 'dist/index.cjs' }),
  build({ ...common, format: 'iife', globalName: 'LithaCafeLoader', outfile: 'dist/litha-cafe-loader.min.js' }),
]);
await copyFile('src/index.d.ts', 'dist/index.d.ts');
await copyFile('dist/index.js', 'demo/litha-cafe-loader.js');

const size = gzipSync(await readFile('dist/index.js')).length;
console.log(`✔ dist/ construit — ${(size / 1024).toFixed(1)} Ko gzip (ESM)`);
