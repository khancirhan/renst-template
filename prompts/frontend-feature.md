# Building a frontend feature

You are working in `apps/<app>` (Vite + React + TanStack Router). The conventions are decided: **follow them;
don't bring your own.** A screen that works but invents its own patterns is a failure here.

## 0. Read first, in this order

1. `docs/frontend.md`: folders, the 14 rules and the "Never use" list, a new feature in order, the worked example.
2. `docs/design-system.md` and `design/tokens/README.md`: components, tokens, content rules.
3. `docs/api-contracts.md`: what the client may expect from the wire.
4. `docs/DECISIONS.md`: wins over the other docs.
5. `apps/web/src/features/items/`, `apps/web/mocks/`, `apps/web/test/items.test.tsx`: the worked example. Match it.
6. The contract (`packages/<app>-schemas`, `docs/api/<resource>.md`) **before** the design: it records why a drawn
   field was dropped or reshaped.
7. The design, in full (every state, every string), as the visual reference, not the data reference. Optional:
   with no mockup, design from how the user described the screen, and fill the rest from the existing UI
   (`features/items/`, the closest screen). Your layout and copy go in the PLAN for approval.

## 1. Answer these back before writing code

1. Which screens, and which existing screen is the closest precedent for each?
2. Which permission keys, and what does each gate? Unknown keys are a question.
3. The exact contract: read models and write bodies. Do they exist? If not: the `api-contract` skill first.
4. Three lists: in the contract and drawn → build; drawn but not in the contract → a gap, report it, don't invent;
   in the contract but not drawn → ask. (No design at all: skip this; every contract field is shown.)
5. Every component, hook and mock handler you will add, one line each with its purpose. Wait for a go-ahead.
6. What is genuinely ambiguous?

## 2. Non-negotiables (full versions in `docs/frontend.md`)

- Permissions at all three layers, decided once per page and passed down.
- Every response parsed; every mutation `mutateAsync` in `try/catch`; 422 → `setError`, the rest → toast.
- Form schema ≠ wire schema; mapped in `utils/`.
- `@repo/ui` as it is, token classes only. No restyling, no new primitive, no token edits.
- No dummy data, no plausible fallbacks: render the absence.
- Nothing from `docs/frontend.md` › Never use (direct `fetch`/axios, `useEffect` fetching, server data in a store…).
- Accessible: labelled controls, real buttons and links, queried by role in the test (rule 14).
- Build inline first; extract shared pieces on the second or third use.

## 3. Before you say it's done

- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:check` and `pnpm test:<app>` pass.
- [ ] The screen test covers: list renders, each write's toast, a client validation message, a server 422 under its
      field, each 409, the load-error state, and a role without the keys seeing no write controls.
- [ ] You ran the app (`pnpm dev:<app>`), clicked the real flow, checked the console, compared with the design. If
      you couldn't, say so.
- [ ] Copy re-read against the content rules.
- [ ] The REPORT block (`prompts/WORKING-AGREEMENT.md`); never omit "Design vs contract".
