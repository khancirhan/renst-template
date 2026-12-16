# Working rules

A pnpm monorepo template: `apps/web` (Vite + React + TanStack Router + Tailwind v4), `apps/web-api` (NestJS),
and shared packages: `@repo/web-schemas` (the Zod contracts both sides parse), `@repo/ui` (the design system),
`@repo/api-client` (HTTP + TanStack Query), `@repo/nest-common` (API plumbing), `@repo/utils`.

This repo has decided conventions and written reasons behind them. **Follow them; do not bring your own.**
Something that works but invents its own pattern is a failure here: drift costs more than a question does.

## Hierarchy of truth

When sources disagree, this order decides.

1. **The contract**: `packages/<app>-schemas` and `docs/api/<resource>.md`. Authoritative for **data**: which
   fields exist, types, nullability, pagination, errors, status codes, copy.
2. **The existing code**: `apps/web/src/features/items/` and `apps/web-api/src/item/` are the worked examples.
   Authoritative for **how things are built**. This beats a mockup; stay consistent and flag the difference.
3. **The design**: authoritative for **how it looks**. It is optional. In order: a mockup or screenshot (in
   `design/` or given in the task); otherwise **how the user describes the screen**; otherwise the existing UI
   (`features/items/` and the closest screen). Translate raw pixels onto the token scale; never paste them.
   Whatever you designed yourself (no mockup) goes in the PLAN for approval. `design/tokens/` is not optional:
   it is the design system's source and the build reads it.
4. **`docs/DECISIONS.md` beats the other docs**: it is the newer record. Add to it, never silently contradict it.

## Standing rules: every change, however small

- **Never invent a field**: not in storage, a DTO or the UI. A field the design shows with no contract behind it is
  a gap to report; that part of the work stops there.
- **No dummy data, no plausible fallbacks.** `value ?? somethingPlausible` is banned: a wrong value that looks right
  is worse than none. Render the absence (empty state, a dash).
- **Never restyle a `@repo/ui` component or edit the tokens as a side effect** of feature work. If a component can't
  express the design, stop and say so. (A hook asks before any edit under `packages/ui/src/`.)
- **Never change a contract to make an implementation easier.** Raise it.
- **Ask rather than guess.** The moment you are *choosing* (an absent field name, an undrawn state, a missing
  permission key, two reasonable shapes), stop and ask. Propose improvements; don't implement them unannounced.
- **Stay in scope.** No neighbouring refactors, dependency upgrades or unrelated lint fixes. Mention them.
- **Tests are part of the change.** A new or changed endpoint ships with `apps/<app>-api/test/<module>.e2e-spec.ts`.
  A new or changed screen ships with its MSW mock (`mocks/<resource>-mock.ts` + `mocks/handlers.ts`) and
  `apps/<app>/test/<feature>.test.tsx`. Same commit. `pnpm test:check` fails a module or feature without its test.
- **Breaking API changes bump `CLIENT_VERSION`** (`packages/<app>-schemas/src/client-version.ts`) in the same commit.
  What counts as breaking: `docs/api-contracts.md` › Breaking changes.
- **A new convention goes in the docs in the same commit**, plus a numbered entry in `docs/DECISIONS.md`.
- **No new dependency without asking.** First check what is installed and what `@repo/*` already exports. A few
  lines of code, the platform or an installed package beats a new one. When one is truly needed, ask with: what
  it does, why the existing ones can't, its weekly downloads and last release. Add it to the one package that
  uses it (`pnpm --filter <package> add <dep>`), never to the root, and commit the lockfile with it.
- **Never use** the libraries and patterns listed in `docs/frontend.md` › Never use. Each has a house replacement.
- **Never log secrets or personal data** (`docs/backend.md` rule 13).

## Commits and pull requests

- **Branch** from `main`: `<type>/<short-kebab-summary>` (`feat/item-export`, `fix/item-delete-409`).
- **Commit messages**: `<type>(<scope>): <summary>`, imperative, under 72 characters, no trailing period.
  Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build`, `ci`. Scope is the app, package or feature
  (`web-api`, `ui`, `items`). The body says why, when the summary can't.
- **One concern per commit**, and each commit passes `pnpm check`: code, its tests, its mock and its docs together.
- **Pull requests** use `.github/pull_request_template.md`. Never commit `.env`, secrets or generated `dist/`.
- Commit or push only when asked.

## Which skill to use

| Task | Skill |
|---|---|
| Starting a real project from this template | `new-project` |
| New table/collection, or reviewing one | `db-design` |
| The contract for a resource, before code | `api-contract` |
| Any endpoint, service, repository | `backend-feature` |
| Any screen, dialog, form, table | `frontend-feature` |
| Changing a field or contract that is already built | `change-impact` |

Each reads `prompts/WORKING-AGREEMENT.md` (plan / ambiguity / report gates), then its `prompts/*.md`.

## Where the rules live

`docs/ARCHITECTURE.md` (repo shape, packages, import boundaries, adding an app) · `docs/frontend.md` ·
`docs/backend.md` · `docs/database.md` (the storage seam; Drizzle or Mongoose) · `docs/api-contracts.md` ·
`docs/design-system.md` · `docs/DECISIONS.md` · `deploy/README.md`.

## Commands

`pnpm dev:web` (:3001, mocks on by default) · `pnpm dev:web-api` (:3333, needs `.env` from `.env.example`) ·
`pnpm test:web` · `pnpm test:web-api` · `pnpm test:check` · `pnpm lint` · `pnpm format` · `pnpm typecheck` ·
`pnpm build` · `pnpm check` (everything CI runs). Before committing, run the tests of each app the change touches;
a change in `packages/*` runs every app that uses it.
