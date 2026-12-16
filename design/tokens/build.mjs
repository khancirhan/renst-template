// Builds tokens.css and tokens.ts from tokens.json. No dependencies: `node build.mjs`.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

const isToken = (n) => n && typeof n === 'object' && '$value' in n;
const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), src);

function resolve(value, seen = []) {
    if (typeof value !== 'string') return value;
    const m = value.match(/^\{([^}]+)\}$/);
    if (!m) return value;
    if (seen.includes(m[1])) throw new Error(`Circular token reference: ${[...seen, m[1]].join(' -> ')}`);
    const t = get(m[1]);
    if (!isToken(t)) throw new Error(`Unknown token reference {${m[1]}}`);
    return resolve(t.$value, [...seen, m[1]]);
}

// Walk every token except the base palette, which components must not use directly.
const flat = []; // { path: [...], token }
(function walk(node, path) {
    for (const [k, v] of Object.entries(node)) {
        if (k.startsWith('$')) continue;
        if (isToken(v)) flat.push({ path: [...path, k], token: v });
        else if (v && typeof v === 'object') walk(v, [...path, k]);
    }
})(src, []);

const cssName = (path) => `--ds-${path.join('-').replace(/\./g, '_')}`;
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const camel = (s) => (/^\d/.test(s) ? s : s.replace(/-(\w)/g, (_, c) => c.toUpperCase()));

/* ---------- tokens.css ---------- */
const lines = [];
const classes = [];
const semantic = flat.filter((f) => f.path[0] !== 'base');
for (const { path, token } of semantic) {
    const v = resolve(token.$value);
    if (token.$type === 'typography') {
        // text styles become a group of variables plus a utility class
        const decl = [];
        for (const [prop, raw] of Object.entries(v)) {
            const name = cssName([...path, kebab(prop)]);
            lines.push(`  ${name}: ${raw};`);
            decl.push(`  ${kebab(prop)}: var(${name});`);
        }
        classes.push(`.ds-${path.slice(1).join('-')} {\n${decl.join('\n')}\n}`);
        continue;
    }
    const desc = token.$description ? ` /* ${token.$description} */` : '';
    lines.push(`  ${cssName(path)}: ${v};${desc}`);
}
const css = `/* Generated from tokens.json by build.mjs. Do not edit by hand. */
:root {
${lines.join('\n')}
}

/* Text styles */
${classes.join('\n\n')}
`;
writeFileSync(join(here, 'tokens.css'), css);

/* ---------- tokens.ts ---------- */
// Two views of the same tokens: `vars` (CSS variable references, use these in components)
// and `values` (resolved raw values, for canvas/charts/native where CSS variables don't work).
function build(kind) {
    const out = {};
    for (const { path, token } of semantic) {
        let node = out;
        path.slice(0, -1).forEach((k) => {
            node = node[camel(k)] ??= {};
        });
        const leaf = camel(path[path.length - 1]);
        const v = resolve(token.$value);
        if (token.$type === 'typography') {
            node[leaf] = Object.fromEntries(
                Object.entries(v).map(([p, raw]) => [
                    p,
                    kind === 'vars' ? `var(${cssName([...path, kebab(p)])})` : raw,
                ]),
            );
        } else {
            node[leaf] = kind === 'vars' ? `var(${cssName(path)})` : v;
        }
    }
    return out;
}
const ts = `// Generated from tokens.json by build.mjs. Do not edit by hand.
// Use \`vars\` in components (follows the CSS variables, so themes can override them).
// Use \`values\` only where CSS variables can't be read (canvas charts, emails, native).

export const vars = ${JSON.stringify(build('vars'), null, 2)} as const;

export const values = ${JSON.stringify(build('values'), null, 2)} as const;

export type Tokens = typeof values;
`;
writeFileSync(join(here, 'tokens.ts'), ts);

console.log(`tokens.css: ${lines.length} variables, ${classes.length} text styles · tokens.ts written`);

/* ---------- tokens.tailwind.css (Tailwind v4 theme) ---------- */
// Maps semantic tokens to short Tailwind names, always through the CSS variables,
// so `bg-surface`, `text-fg-muted`, `border-line`, `rounded-sm`, `h-control-md` follow tokens.css.
const v = (p) => `var(${cssName(p.split('.'))})`;
const twColors = {
    // backgrounds
    page: 'color.bg.page',
    surface: 'color.bg.surface',
    subtle: 'color.bg.subtle',
    footer: 'color.bg.footer',
    field: 'color.bg.field',
    'field-hover': 'color.bg.field-hover',
    'row-hover': 'color.bg.row-hover',
    selected: 'color.bg.selected',
    'selected-strong': 'color.bg.selected-strong',
    'selected-tab': 'color.bg.selected-tab',
    highlight: 'color.bg.highlight',
    overlay: 'color.bg.overlay',
    inverse: 'color.bg.inverse',
    live: 'color.bg.live',
    'live-tile': 'color.bg.live-tile',
    // borders
    line: 'color.border.default',
    'line-subtle': 'color.border.subtle',
    'line-strong': 'color.border.strong',
    focus: 'color.border.focus',
    invalid: 'color.border.invalid',
    // text
    fg: 'color.text.primary',
    'fg-body': 'color.text.body',
    'fg-secondary': 'color.text.secondary',
    'fg-muted': 'color.text.muted',
    'fg-hint': 'color.text.hint',
    'fg-link': 'color.text.link',
    'fg-selected': 'color.text.selected',
    'fg-selected-tab': 'color.text.selected-tab',
    'fg-on-primary': 'color.text.on-primary',
    'fg-danger': 'color.text.danger',
    'fg-on-live': 'color.text.on-live',
    // actions
    primary: 'color.action.primary',
    'primary-hover': 'color.action.primary-hover',
    'primary-active': 'color.action.primary-active',
    danger: 'color.action.danger',
    'danger-hover': 'color.action.danger-hover',
    'danger-subtle': 'color.action.danger-subtle',
    // chart
    'chart-seen': 'color.chart.seen',
    'chart-no-show': 'color.chart.no-show',
    'chart-track': 'color.chart.track',
    'chart-near-full': 'color.chart.near-full',
    'chart-full': 'color.chart.full',
    'accent-purple-bg': 'color.accent.purple-bg',
    'accent-purple-fg': 'color.accent.purple-fg',
    'live-dot': 'color.status.live.dot',
};
for (const tone of ['success', 'warning', 'danger', 'info', 'neutral']) {
    for (const part of ['bg', 'fg', 'dot', 'border', 'tint']) {
        if (get(`color.status.${tone}.${part}`)) twColors[`${tone}-${part}`] = `color.status.${tone}.${part}`;
    }
}
const tw = [];
for (const [name, path] of Object.entries(twColors)) {
    if (!isToken(get(path))) throw new Error(`Tailwind map points at a missing token: ${path}`);
    tw.push(`  --color-${name}: ${v(path)};`);
}
tw.push(`  --font-sans: ${v('font.family.sans')};`, `  --font-mono: ${v('font.family.mono')};`);
for (const r of ['xs', 'sm', 'md', 'lg', 'full']) tw.push(`  --radius-${r}: ${v(`radius.${r}`)};`);
for (const s of ['sm', 'md', 'lg', 'focus', 'focus-invalid']) tw.push(`  --shadow-${s}: ${v(`shadow.${s}`)};`);
for (const c of ['sm', 'md', 'lg', 'xl', 'app-sm', 'app-md', 'app-lg'])
    tw.push(`  --spacing-control-${c}: ${v(`size.control.${c}`)};`);
for (const [k, p] of Object.entries({
    topbar: 'size.topbar',
    'page-header': 'size.page-header',
    'sidebar-collapsed': 'size.sidebar-collapsed',
    'sidebar-expanded': 'size.sidebar-expanded',
    'detail-panel': 'size.detail-panel',
    search: 'size.search',
    'modal-confirm': 'size.modal.confirm',
    'modal-form': 'size.modal.form',
    'modal-wide': 'size.modal.wide',
    'modal-wizard': 'size.modal.wizard',
    'modal-wizard-height': 'size.modal.wizard-height',
    'modal-compare': 'size.modal.compare',
    'table-header': 'size.table.header',
    'table-row': 'size.table.row',
    badge: 'size.badge',
}))
    tw.push(`  --spacing-${k}: ${v(p)};`);
// text sizes: text-display, text-title, text-heading, text-body, text-caption, text-hint
for (const [name, style] of Object.entries({
    display: 'display',
    title: 'page-title',
    heading: 'card-title',
    body: 'body',
    caption: 'caption',
    hint: 'hint',
})) {
    const t = resolve(get(`text-style.${style}`).$value);
    tw.push(`  --text-${name}: ${t.fontSize};`, `  --text-${name}--line-height: ${t.lineHeight};`);
    if (t.letterSpacing) tw.push(`  --text-${name}--letter-spacing: ${t.letterSpacing};`);
}
for (const d of ['fast', 'base', 'slow']) tw.push(`  --transition-duration-${d}: ${v(`motion.duration.${d}`)};`);
writeFileSync(
    join(here, 'tokens.tailwind.css'),
    `/* Generated from tokens.json by build.mjs. Do not edit by hand.
   Tailwind v4 theme: import after tokens.css. Default Tailwind colours are switched off,
   so only design-system tokens exist: bg-surface, text-fg-muted, border-line, bg-primary;
   text sizes are text-display / title / heading / body / caption / hint. */
@theme inline {
  --color-*: initial;
  --color-white: #fff;
  --color-transparent: transparent;
  --color-current: currentColor;
${tw.join('\n')}
}
`,
);
console.log('tokens.tailwind.css written');
