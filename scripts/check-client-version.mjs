// Warns (never fails) when a PR changes an API contract (a *-schemas package) without bumping its CLIENT_VERSION.
// Most such changes are additive and need no bump; the warning is the prompt to decide (docs/api-contracts.md).
// CI checks out the PR merged into its base, so HEAD^1 is the base. Locally: node scripts/check-client-version.mjs origin/main
import { execSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const base = process.argv[2] ?? 'HEAD^1';
const changed = execSync(`git diff --name-only ${base}...HEAD`, { encoding: 'utf8' }).split('\n');
const schemaPackages = readdirSync(new URL('../packages', import.meta.url)).filter((p) => p.endsWith('-schemas'));

for (const pkg of schemaPackages) {
    const dir = `packages/${pkg}/src/`;
    const file = `${dir}client-version.ts`;
    if (changed.some((f) => f.startsWith(dir) && f !== file) && !changed.includes(file)) {
        console.log(
            `::warning file=${file}::${pkg} changed but CLIENT_VERSION didn't. If an older app build can't handle this change (a removed or renamed endpoint or field, a new required field, tighter validation), bump it.`,
        );
    }
}
