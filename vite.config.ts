import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * On this Mac, `npm run dev` plays the ElevenLabs clips from voices-elevenlabs/ when they exist
 * (scripts/make-elevenlabs-voices.ts). They may not be shared publicly, so this is `serve` only: the
 * folder is ignored by git, sits outside public/, and `npm run build` always ships the standard clips.
 */
function privateVoices(): Plugin {
  const dir = join(import.meta.dirname, 'voices-elevenlabs');
  return {
    name: 'private-voices',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const key = /^\/voices\/([\w-]+)\.m4a(?:\?|$)/.exec(req.url ?? '')?.[1];
        const file = key && join(dir, `${key}.m4a`);
        if (!file || !existsSync(file)) return next();
        res.setHeader('Content-Type', 'audio/mp4');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(readFileSync(file));
      });
    },
  };
}

/**
 * The family's own hero names from .env.local (src/config/heroNames.ts): `npm run dev` only, never tests
 * or a build. Only the HERO_ lines are read, so the ElevenLabs key never reaches the browser.
 */
function privateNames(): Plugin {
  return {
    name: 'private-hero-names',
    apply: 'serve',
    config: (_config, { mode }) => (process.env.VITEST ? undefined : { define: { __HERO_ENV__: loadEnv(mode, import.meta.dirname, 'HERO_') } }),
  };
}

export default defineConfig({
  base: './',
  plugins: [privateVoices(), privateNames()],
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 2000 }, // Phaser is one big chunk; that's fine for a local game
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
