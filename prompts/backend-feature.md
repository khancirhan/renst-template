# Building a backend endpoint

You are working in `apps/<app>-api` (NestJS). The conventions are decided: **follow them; don't bring your own.**
An endpoint that works but invents its own shape is a failure here.

## 0. Read first, in this order

This file doesn't restate the rules (a second copy is a second thing that goes stale). These are the source:

1. `docs/backend.md`: layout, the four layers, naming, decorator order, tenancy, errors, auth, tests, traps.
2. `docs/api-contracts.md`: the wire, status codes, field rules, breaking changes.
3. `docs/database.md`: the storage seam and its conventions; which database this project uses (`DECISIONS.md`).
4. `docs/DECISIONS.md`: wins over the other docs.
5. `apps/web-api/src/item/` and `test/item.e2e-spec.ts`: the worked example. Match it.
6. The contract: `packages/<app>-schemas/src/<resource>/` and `docs/api/<resource>.md` if there is one.
7. `docs/database/<table>.md` for every table you touch.

## 1. Answer these back before writing code

If a document doesn't answer one, ask.

1. Is there a contract for this surface? If not and it's non-trivial, the first deliverable is the contract
   (`api-contract` skill), not code.
2. Which endpoints, exact method + path, request and response schema for each?
3. Which permission key per route? A key that doesn't exist yet is a question, not an invention.
4. Which tables/collections, and have you read each one's doc?
5. Every error each route can return, with its exact copy.
6. Which MSW handlers mirror it in `apps/<app>/mocks/handlers.ts`?
7. Does it break an older client build (`CLIENT_VERSION`)?
8. What is genuinely ambiguous?

## 2. Build order

contract → storage (record/schema + doc) → permission keys + seed → repository → mapper → service → controller →
register in `app.module.ts` → e2e spec → web mock handlers → `CLIENT_VERSION` if breaking. Never the controller first.

## 3. Before you say it's done

- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:check` and `pnpm test:<app>-api` pass. Read the warnings.
- [ ] The spec covers: happy path with real values (not an empty list), 401, 403 for a role without the key, 404 for
      another tenant's row, 400 for a malformed id, 422s with `fieldErrors`, each 409, exact copy.
- [ ] Every tenant query runs in `withTenantContext` and filters `tenantId`; ids come from `ctx` only.
- [ ] Every route has `@RequirePermission`/`@RequireMember` and `@ZodResponse` (except 204).
- [ ] The mock handlers answer the same statuses and copy.
- [ ] The REPORT block (`prompts/WORKING-AGREEMENT.md`).
