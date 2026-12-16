// Downloads shadcn/ui new-york-v4 registry items into packages/ui/.shadcn/ (git-ignored reference source).
// Usage: pnpm ui:fetch <name…>
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const names = process.argv.slice(2);
if (!names.length) {
    console.error('usage: pnpm ui:fetch <name…>');
    process.exit(2);
}
const out = path.resolve(import.meta.dirname, '../.shadcn');
await mkdir(out, { recursive: true });

for (const name of names) {
    const res = await fetch(`https://ui.shadcn.com/r/styles/new-york-v4/${name}.json`);
    if (!res.ok) {
        console.error(`${name}: HTTP ${res.status}`);
        process.exitCode = 1;
        continue;
    }
    const item = await res.json();
    for (const file of item.files ?? []) {
        const target = path.join(out, path.basename(file.path));
        await writeFile(target, file.content);
        console.log(`${name}: wrote ${path.relative(process.cwd(), target)}`);
    }
    console.log(`  dependencies: ${(item.dependencies ?? []).join(', ') || '-'}`);
    console.log(`  registryDependencies: ${(item.registryDependencies ?? []).join(', ') || '-'}`);
}
