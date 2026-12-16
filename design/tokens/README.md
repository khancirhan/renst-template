# Design tokens

One source of truth for every visual decision: colour, type, spacing, corners, shadows, sizes, motion and layering.

| File | What it is |
|---|---|
| `tokens.json` | **The source.** Edit only this. |
| `build.mjs` | `pnpm tokens` regenerates the three files below. No dependencies. |
| `tokens.css` | CSS variables on `:root` (`--ds-…`) plus a class per text style (`.ds-body`, `.ds-page-title`…). |
| `tokens.tailwind.css` | The Tailwind v4 theme mapped onto those variables (`bg-surface`, `text-fg-muted`…). |
| `tokens.ts` | The same tokens for TypeScript: `vars` (CSS variable references) and `values` (raw values). |

`packages/ui/src/styles/index.css` imports `tokens.css` and `tokens.tailwind.css`; apps import `@repo/ui/styles.css`.

## Two layers

- **`base`** is the raw palette (`gray.500`, `blue.600`…). It exists so the semantic layer can refer to it.
  **Components never use it**, and it isn't exported.
- **Everything else is semantic**, named for the job: `color.text.muted`, not "gray 500"; `color.action.primary`,
  not "blue 600". A colour changes in one place and the reason for each stays readable.

Rebranding a project: change the `base` palette (and `font`), run `pnpm tokens`, check contrast (below).

## Rules the tokens encode

- **Colour.** `action.primary` only for the one main action, selection, focus and links. Everything else is neutral.
  `status.*` colours appear only on badges, alerts and validation. Categories use `status.neutral`, never a status colour.
- **Corners.** `radius.xs` (6) small marks · `radius.sm` (8) every control · `radius.md` (12) containers ·
  `radius.lg` (16) dialogs. `radius.full` only for avatars, radios, switches, status dots and progress bars.
- **Control heights.** `size.control.sm` 28 (in tables) · `md` 34 (default) · `lg` 40 (dialog footers, primary page
  actions) · `xl` 46 (sign-in). Controls on one row share a height. `app-sm` / `app-md` / `app-lg` are the touch sizes.
- **Surfaces.** Page `bg.page`; cards `bg.surface` with a 1px `border.default` and no shadow. Shadows only on things
  that float: `shadow.md` for menus, popovers and toasts; `shadow.lg` for dialogs.
- **Selected.** A selected date, step or primary choice is `bg.selected-strong`. A selected row, nav item or page
  number is `bg.selected` with `text.selected`.
- **Numbers.** Anything that lines up uses `text-style.numeric` (tabular figures).
- **Layering.** Menus 50 · modal 60/61 · a confirm opened from a modal 70/71 · toast 80, so Undo is always reachable.

## Contrast

Keep text at WCAG AA (4.5:1) when changing colours. With the shipped palette: `text.primary` 17.8 and `text.body`
10.5 on white; `text.muted` 4.97 on white and 4.60 on `bg.page`; white on `action.primary` 5.43. Two limits:
`text.muted` on `bg.field` is 4.36 (inside a filled field use `text.body` for labels, muted for placeholders only),
and `text.hint` is 2.58 (placeholders, disabled text and "—" only, never text someone must read).
