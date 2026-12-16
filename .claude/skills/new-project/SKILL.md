---
name: new-project
description: Use when starting a real project from this template — "set up a new project", "use this template for X", "initialise the repo", renaming the template, choosing the database, branding. Turns the template into the project without breaking its conventions.
user-invocable: true
---

# New project from the template

Read `CLAUDE.md` and `prompts/WORKING-AGREEMENT.md` first. Make a todo per numbered step. Ask; don't assume.

## 1. Ask, in one message

- Project name (package scope, e.g. `@acme/*`), and the repo's `<owner>/<repo>`.
- Which apps: keep the single `web` + `web-api` pair, rename it (`admin` + `admin-api`…), or add more pairs?
- Database: Postgres + Drizzle, or MongoDB + Mongoose (`docs/database.md` lays out both)? Tenancy: one tenant per
  account, several, or none?
- Brand: primary colour and font (or "keep the defaults").
- Deploy target: the compose-over-SSH setup in `deploy/`, or something else?

## 2. GATE: post the PLAN and stop

List every file each answer changes.

## 3. Apply

1. **Rename**: root `package.json` `name`; `@app/*` → the new scope in every app `package.json`, the root scripts'
   `--filter`s and the Dockerfiles; the page `<title>` in `apps/*/index.html`.
2. **App pairs**: per `docs/ARCHITECTURE.md` › Adding an app pair (folders, packages, env prefix, ports, scripts,
   Biome overrides, deploy matrix, compose services). Keep `scripts/check-tests.mjs` passing.
3. **Database**: follow the chosen option in `docs/database.md` exactly: the package or module, `Database`
   (`withTenantContext` / `transaction`), schema files, migrations, seed (the same accounts as `mocks/session-mock.ts`),
   the repositories of `auth` and `item`, `UniqueViolation` mapping, `.env.example`, `test/test-env.ts` + global setup
   with a throwaway test database, CI service container, the deploy `migrate` job. Every existing e2e spec must
   still pass unchanged: that is the proof the seam held.
4. **Brand**: `design/tokens/tokens.json` `base` palette and font, `pnpm tokens`, check contrast per
   `design/tokens/README.md`; the font link in `index.html`.
5. **Deploy**: `<owner>/<repo>` in `deploy/*/compose.yaml`, ports, `deploy/README.md`.
6. **Record** every choice as numbered rows in `docs/DECISIONS.md` (from #31).
7. Keep `items` as the reference until the first real resource exists; then delete its module, feature, mock,
   tests, schema and permission keys together.

## 4. Verify, then the REPORT

`pnpm install && pnpm check` passes; `pnpm dev:web-api` + `pnpm dev:web` with mocks off; sign in and use Items.
