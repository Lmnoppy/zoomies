import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 2000 }, // Phaser is one big chunk; that's fine for a local game
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
