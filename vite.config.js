import { defineConfig } from 'vite';

// User site (JFeng2048.github.io) is served from the domain root.
export default defineConfig({
  base: '/',
  build: { chunkSizeWarningLimit: 1200 },
});
