import { fileURLToPath } from 'node:url';
import { defineConfig, searchForWorkspaceRoot } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  ...(mode !== 'loader-registry' && {
    resolve: {
      alias: { 'litha-cafe-loader': fileURLToPath(new URL('../dist/index.js', import.meta.url)) },
    },
    server: {
      fs: {
        allow: [searchForWorkspaceRoot(process.cwd()), fileURLToPath(new URL('../dist', import.meta.url))],
      },
    },
  }),
}));
