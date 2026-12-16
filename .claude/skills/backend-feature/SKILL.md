---
name: backend-feature
description: Use when building or changing any endpoint, controller, service, repository or mapper in apps/*-api — "implement the invoices API", "add an endpoint", "wire this contract to the database". Implements an approved contract following the repo's NestJS conventions, with its e2e spec and web mock.
user-invocable: true
---

# Backend feature

You implement an **approved contract**; the client parses those exact shapes, so a mismatch is a runtime break.

Read `prompts/WORKING-AGREEMENT.md`, then `prompts/backend-feature.md` (it lists what to read and the checklist).
Make a todo per numbered step.

## 1. The contract

Read the schemas and `docs/api/<resource>.md` end to end. No contract and non-trivial → stop, use `api-contract`.
Write down each endpoint: method, path, request, response, permission, errors with copy.

## 2. The data

`docs/database.md` and `docs/database/<table>.md` for each table. A new table → `db-design` first.

## 3. The precedent

`apps/web-api/src/item/` and `test/item.e2e-spec.ts`. Match them. If you're choosing a structure, a method name or a
validation approach, stop: the choice has been made.

## 4. GATE: the PLAN block, then stop

## 5. Build, in this order

contract (if not yet in code) → storage → permission keys + seed → repository → mapper → service → controller →
`app.module.ts` → `test/<module>.e2e-spec.ts` → the web mock handlers → `CLIENT_VERSION` if breaking.

The dangerous ones (full list in `docs/backend.md`): tenant ids from `ctx` only; `withTenantContext` + explicit
`tenantId` filter in every query; only repositories know storage; `@ZodResponse` on every route; `AppError`, never a
reformatting try/catch; `UniqueViolation` caught outside the transaction; no `Promise.all` in one `tx`; clock values
as parameters.

## 6. Verify, then the REPORT block

`pnpm lint`, `pnpm typecheck`, `pnpm test:check`, `pnpm test:<app>-api`. Values checked, not just status codes.
Permissions proven both ways. Mocks answer the same.
