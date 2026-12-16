# Design system

`@repo/ui` is the only component library. Its components keep shadcn/ui's structure (Radix primitives,
`data-slot` attributes) and take their styles from the tokens. Apps use them as they are.

## Tokens

`design/tokens/tokens.json` is the source of every colour, type style, space, radius, shadow, size, motion and
layer. `pnpm tokens` regenerates `tokens.css` (CSS variables `--ds-…`), `tokens.tailwind.css` (the Tailwind
theme) and `tokens.ts`; commit all of them together. Details and the rules each token encodes:
`design/tokens/README.md`.

- **Two layers**: `base` is the raw palette and is never used by a component. Everything else is semantic, named
  for its job (`color.text.muted`, `color.action.primary`).
- Tailwind's default palette and scales are switched off: only token classes exist (`bg-surface`, `text-fg-muted`,
  `border-line`, `h-control-md`, `rounded-md`). `pnpm ui:check` fails on a class the theme doesn't define.
- **Rebranding a project** is a `tokens.json` change (the `base` palette and fonts), not a component change.

## Using components

- Build from `@repo/ui`: no second component library, no hand-rolled copy of a primitive that exists.
- Never add padding, sizes, colours or variants to a component to make one screen match. If a component can't
  express the design, stop and ask: that is a design-system change. A Claude hook asks before any edit under
  `packages/ui/src/`.
- Forms use `FieldBlock` (label, hint, error, ids wired); selects use the popover `Select`; lists use `DataTable`
  (server pagination, `toolbar` and `note` slots); dialogs are `Modal`, `FormDialog` and `ConfirmDialog`; pages are
  `PageHeader` + `PageContainer`; failures `ErrorState`; empties `Empty`; toasts `toast()` from `@repo/ui`.
- A new shared component: `pnpm ui:fetch <name>` downloads shadcn's source into `packages/ui/.shadcn/` for
  reference; port its structure into `packages/ui/src/components/<name>.tsx` with token classes, export it from
  `index.ts`. Promote a pattern to `@repo/ui` on its second or third use, not its first.

## Content rules

- Sentence case everywhere. No colons on labels.
- Buttons repeat the verb and the object: "Add item", "Delete item", "Save changes"; never "Submit" or "OK" for an
  action.
- Destructive dialogs ask a question with the name ("Delete Alpha?") and state the consequence.
- Errors say what happened and what to do: "Alpha is active. Turn it off before deleting it."
- Empty states are written per screen ("No items yet."), never "No data".
- Every number that lines up (counts, codes, times, money) uses tabular figures (`tabular`).
- Curly quotes and apostrophes in copy (“ ” ’).
- Accessibility: every icon button has a `label`; every input a label; dialogs a title; status is never colour alone.
