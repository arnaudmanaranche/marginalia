import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { registryPlugin } from './showcase/registry.mjs';

// Marginalia UI, the site that shows the studio's components (docs/reference/studio.md). Built apart
// from the studio, into its own folder, so the bot never ships it. Relative base and hash routes: the
// build works from any static host, at any path.
export default defineConfig({
  root: fileURLToPath(new URL('./showcase', import.meta.url)),
  publicDir: false,
  base: './',
  plugins: [react(), tailwindcss(), registryPlugin()],
  server: { port: 4480 },
  preview: { port: 4480 },
  build: { outDir: '../showcase-dist', emptyOutDir: true },
});
