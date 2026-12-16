import { rmSync } from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// The client calls `/api/*` on its own origin and the dev server proxies it, so nothing is preflighted (no CORS).
let keepWorker = false;

export default defineConfig(({ mode }) => {
    // API_TARGET (no VITE_ prefix, so it stays out of the bundle) comes from .env.<mode>; default: the local API.
    const API_TARGET = loadEnv(mode, import.meta.dirname, '').API_TARGET || 'http://localhost:3333';
    return {
        plugins: [
            react(),
            tailwindcss(),
            {
                // msw's worker is only for mock builds; Vite copies all of `public/` into the build.
                name: 'drop-mock-service-worker',
                apply: (_, { command }) => command === 'build',
                configResolved(config) {
                    keepWorker = config.env.VITE_ENABLE_MOCKS === 'true';
                },
                closeBundle() {
                    if (!keepWorker)
                        rmSync(path.resolve(import.meta.dirname, 'dist/mockServiceWorker.js'), { force: true });
                },
            },
        ],
        server: {
            port: 3001,
            proxy: { '/api': { target: API_TARGET, changeOrigin: true } },
        },
        preview: { port: 3001 },
        resolve: {
            alias: {
                '@': path.resolve(import.meta.dirname, './src'),
                // Mocks live outside src/ so the throwaway layer is visibly separate.
                '@mocks': path.resolve(import.meta.dirname, './mocks'),
            },
        },
    };
});
