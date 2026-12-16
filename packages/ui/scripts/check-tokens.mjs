// pnpm ui:check — fails on class names our theme doesn't define, and on the plan's strip list.
// Asks Tailwind itself (loaded with packages/ui's stylesheet) whether each class exists, so a
// misspelt or shadcn-only name (bg-muted, h-9-ish custom scales, dark:…) can't render as nothing.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { __unstable__loadDesignSystem as loadDesignSystem } from '@tailwindcss/node';

const root = path.resolve(import.meta.dirname, '../../..');
const styles = path.join(root, 'packages/ui/src/styles');
const ds = await loadDesignSystem(await readFile(path.join(styles, 'index.css'), 'utf8'), { base: styles });

async function walk(dir, out = []) {
    for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
        if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) await walk(p, out);
        else if (/\.tsx?$/.test(e.name)) out.push(p);
    }
    return out;
}
const apps = (await readdir(path.join(root, 'apps'))).map((a) => path.join(root, 'apps', a, 'src'));
const uiFiles = await walk(path.join(root, 'packages/ui/src'));
const files = [...uiFiles, ...(await Promise.all(apps.map((a) => walk(a)))).flat()].filter(
    (f) => f.endsWith('.tsx') || f.startsWith(path.join(root, 'packages/ui/src')),
);

// data-slot values the components define.
const slots = new Set();
for (const f of uiFiles) {
    for (const m of (await readFile(f, 'utf8')).matchAll(/data-slot[=:]\s*\{?\s*["'`]([\w-]+)["'`]/g)) slots.add(m[1]);
}

// Roots of utilities we police; any other unknown word in a string is just a string.
const UTILITY =
    /^-?(bg|text|border(-[xytrblse])?|ring|outline|fill|stroke|divide|placeholder|accent|caret|decoration|shadow|rounded(-[a-z]+)?|h|w|size|min-[hw]|max-[hw]|p[xytrblse]?|m[xytrblse]?|gap(-[xy])?|space-[xy]|inset(-[xy])?|top|left|right|bottom|z|from|via|to|leading|tracking|font|opacity|translate-[xy]|basis|animate|duration|ease|delay)-/;
const STRIP = /(^|:)(dark|rtl|ltr):|-(slate)-/;

// Utility part of a candidate: after the last ':' outside brackets.
function base(c) {
    let depth = 0;
    let cut = 0;
    for (let i = 0; i < c.length; i++) {
        if (c[i] === '[' || c[i] === '(') depth++;
        else if (c[i] === ']' || c[i] === ')') depth--;
        else if (c[i] === ':' && depth === 0) cut = i + 1;
    }
    return c.slice(cut).replace(/^!|!$/g, '');
}

function problem(c) {
    if (STRIP.test(c)) return 'strip list';
    for (const m of c.matchAll(/slot=([\w-]+)/g)) if (!slots.has(m[1])) return `no data-slot="${m[1]}" in packages/ui`;
    const b = base(c);
    if (!UTILITY.test(b)) return null;
    const css = ds.candidatesToCss([c])[0];
    if (!css) return 'unknown to the theme';
    // Default-theme scales that tokens.tailwind.css doesn't override (text-sm, rounded-xl, bg-… from defaults).
    if (/var\(--(text|radius|color)-/.test(css)) return 'Tailwind default, not a design-system token';
    if (/^-?shadow-/.test(b) && /--tw-shadow: (?!var\(--ds)/.test(css) && !/^shadow-(none|\[)/.test(b))
        return 'Tailwind default shadow, not a design-system token';
    return null;
}

const findings = [];
for (const f of files) {
    const lines = (await readFile(f, 'utf8')).split('\n');
    lines.forEach((line, i) => {
        if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
        for (const m of line.matchAll(/(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g)) {
            const before = line.slice(0, m.index);
            // An object key ({ 'aria-label': … }): a string after `{`, `,` or line start and before `:`.
            // A ternary's true branch (x ? 'a' : 'b') is followed by `:` too, but not preceded by `{` or `,`.
            if (/^\s*:(?!\S)/.test(line.slice(m.index + m[0].length)) && /(^|[{,])\s*$/.test(before)) continue;
            // JSX attributes: only class lists (className, class, boxClassName…); position="bottom-center" isn't one.
            const attr = /([\w-]+)=\{?\s*$/.exec(before);
            if (attr && !/^class(Name)?$|ClassName$/.test(attr[1])) continue;
            for (const c of m[2].split(/\s+/)) {
                if (!c || /^\$\{|[{}]/.test(c)) continue;
                const why = problem(c);
                if (why) findings.push(`${path.relative(root, f)}:${i + 1} ${c}  (${why})`);
            }
        }
    });
}
for (const x of findings) console.log(x);
console.log(findings.length ? `\n${findings.length} finding(s)` : 'ui:check: clean');
process.exit(findings.length ? 1 : 0);
