// Fails when an API module or a web feature has no test file (CLAUDE.md: tests are part of the change).
// Works for every app pair: apps/<x>-api/src/<module>/ needs apps/<x>-api/test/<module>.e2e-spec.ts, and
// apps/<x>/src/features/<feature>/ needs apps/<x>/test/<feature>.test.tsx (or <feature>-<screen>.test.tsx).
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Folders with no routes or screen of their own, each with the reason.
const EXEMPT = {
    api: ['common', 'database'], // no routes; covered through every spec
    web: [],
};

const root = join(import.meta.dirname, '..');
const dirs = (path) =>
    existsSync(join(root, path))
        ? readdirSync(join(root, path), { withFileTypes: true })
              .filter((e) => e.isDirectory())
              .map((e) => e.name)
        : [];

const missing = [];
let modules = 0;
let features = 0;
for (const app of dirs('apps')) {
    if (app.endsWith('-api')) {
        for (const d of dirs(`apps/${app}/src`).filter((d) => !EXEMPT.api.includes(d))) {
            modules++;
            const test = `apps/${app}/test/${d}.e2e-spec.ts`;
            if (!existsSync(join(root, test))) missing.push(`apps/${app}/src/${d}/ has no ${test}`);
        }
    } else {
        const tests = existsSync(join(root, `apps/${app}/test`)) ? readdirSync(join(root, `apps/${app}/test`)) : [];
        for (const d of dirs(`apps/${app}/src/features`).filter((d) => !EXEMPT.web.includes(d))) {
            features++;
            const split = tests.some((f) => f.startsWith(`${d}-`) && f.endsWith('.test.tsx'));
            if (!tests.includes(`${d}.test.tsx`) && !split)
                missing.push(`apps/${app}/src/features/${d}/ has no apps/${app}/test/${d}.test.tsx`);
        }
    }
}

if (missing.length) {
    console.error(missing.join('\n'));
    process.exit(1);
}
console.log(`test check: ok (${modules} api modules, ${features} features)`);
