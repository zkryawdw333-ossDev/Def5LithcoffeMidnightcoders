import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

// Faits affichés sur l'étiquette, lus dans le paquet lui-même au moment du build.
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const bundle = readFileSync(new URL('../dist/index.js', import.meta.url));
const gzipKo = (gzipSync(bundle).length / 1024).toFixed(1).replace('.', ',');

export default defineConfig({
  plugins: [react()],
  define: {
    __PKG_VERSION__: JSON.stringify(pkg.version),
    __PKG_GZIP_KO__: JSON.stringify(gzipKo),
    __PKG_DEPS__: JSON.stringify(Object.keys(pkg.dependencies || {}).length),
  },
  // Le paquet est relié localement (file:..) tant qu'il n'est pas publié sur npm.
  server: { fs: { allow: ['..'] } },
  build: { target: 'es2020' },
});
