import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

// vite.config.ts is a function (it reads .env.<mode>), so it's called with Vitest's env, then merged.
export default defineConfig((configEnv) =>
    mergeConfig(
        viteConfig(configEnv),
        defineConfig({
            test: {
                environment: 'jsdom',
                setupFiles: ['test/setup.ts'],
                testTimeout: 20_000,
                include: ['test/**/*.test.tsx'],
            },
        }),
    ),
);
