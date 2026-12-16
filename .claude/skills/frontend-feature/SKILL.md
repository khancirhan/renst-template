---
name: frontend-feature
description: Use when building or changing any screen, page, dialog, form, table or component in apps/<app> — "build the invoices page", "add a filter", "wire this screen to the API", implementing a design or mockup. Contract first, then precedent, then design; ships with its mock and screen test.
user-invocable: true
---

# Frontend feature

**The contract says what data exists, the existing code says how it's built, the design says how it looks.**
Building from the design first and retrofitting the contract is the failure this skill prevents.

Read `prompts/WORKING-AGREEMENT.md`, then `prompts/frontend-feature.md`. Make a todo per numbered step.

## 1. The contract, before anything else

Schemas in `packages/<app>-schemas` and `docs/api/<resource>.md`, Decisions and Open included. Write down the exact
field list. No contract → `api-contract` first.

## 2. The design

Read it in full: every state, every string (labels, hints, empty states, toasts, confirm text).

**No mockup?** That's normal (`design/` mockups are optional); don't block on it. Design from **how the user
described the screen** first; for anything they didn't describe, the existing UI is the design: lay it out like
`features/items/` and the closest existing screen (page header, toolbar with search, `DataTable`, a dialog
form, a confirm dialog) with `@repo/ui` components and tokens only, show every field the contract has, and give it loading, empty, error
and no-permission states. Write the copy yourself in the same plain voice as items. List the layout and every
string you chose under "Design choices" in the PLAN, so they're approved before you build. Skip step 3.

## 3. Diff the two: the step that gets skipped

- In the contract and drawn → build it.
- Drawn but not in the contract → a gap. Report it; don't invent the field, mock a value or substitute a default.
- In the contract but not drawn → ask.

## 4. The precedent

`apps/web/src/features/items/`, `mocks/`, `test/items.test.tsx`, and the closest existing screen. Where the design
implies a pattern this repo doesn't use, keep the repo's pattern and record it under Deviations.

## 5. GATE: the PLAN block, then stop

## 6. Build, in this order (`docs/frontend.md` › A new feature, in order)

schemas (if not yet in code) → mock data + handlers → `routes.ts` path + nav entry + permission keys in the mock
session → the feature folder → `routes.tsx` with the `beforeLoad` guard → `router.tsx` → `test/<feature>.test.tsx`.

## 7. Verify, then the REPORT block

`pnpm lint`, `pnpm typecheck`, `pnpm test:check`, `pnpm test:<app>`. Run the app and click the real flow. Gating
proven both ways. Copy re-read. "Design vs contract" is never omitted.
