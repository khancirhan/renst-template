import { resolve } from 'node:path';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';
import { testEnv } from './test/test-env';

export default defineConfig({
    plugins: [
        swc.vite({
            jsc: {
                parser: { syntax: 'typescript', decorators: true },
                transform: { legacyDecorator: true, decoratorMetadata: true },
                target: 'es2022',
                keepClassNames: true,
            },
        }),
    ],
    oxc: false, // SWC owns TS transforms; Vite 8's default (oxc) drops decorator metadata
    resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
    test: {
        include: ['test/**/*.e2e-spec.ts'],
        // One spec file at a time: specs share whatever database the app is wired to (docs/backend.md › Tests).
        fileParallelism: false,
        env: testEnv,
        hookTimeout: 60_000,
        testTimeout: 15_000,
    },
});
