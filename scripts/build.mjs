// Construit le paquet npm dans dist/ : module ES, CommonJS et types TypeScript.
import { build } from 'esbuild';
import { copyFile, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

const common = { entryPoints: ['src/index.js'], bundle: true, minify: true, target: 'es2019', legalComments: 'inline' };
await Promise.all([
  build({ ...common, format: 'esm', outfile: 'dist/index.js' }),
  build({ ...common, format: 'cjs', outfile: 'dist/index.cjs' }),
]);
await copyFile('src/index.d.ts', 'dist/index.d.ts');
console.log('✔ dist/ construit');
