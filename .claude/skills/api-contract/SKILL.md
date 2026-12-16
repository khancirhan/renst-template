---
name: api-contract
description: Use when designing the API contract for a resource before implementation — "design the contract for invoices", "what should this endpoint return", request/response shapes, DTOs, pagination, filters, permissions, error copy. Produces docs/api/<resource>.md, never code.
user-invocable: true
---

# API contract design

The contract is what both sides build against, so it is written and approved **before** any controller or screen.
**This skill produces a document. It does not write schemas, code or migrations.**

Read `prompts/WORKING-AGREEMENT.md` first. Make a todo per numbered step. One surface at a time: list reads, then
detail reads, then writes; each changes what the next needs.

## 1. Read

- `docs/api-contracts.md`: the wire and the field rules. `docs/api/_TEMPLATE.md`: the format.
- `packages/web-schemas/src/item/item-schemas.ts`: a contract as code.
- `docs/database/<table>.md` for every table involved: **every response field traces to a stored value.**
- `docs/DECISIONS.md`. The design for the screens that use it: it informs the contract, it doesn't dictate it.

## 2. Decide field by field

- Raw values; the client composes and formats. The exception: a predicate the server already owns.
- Server-owned vocabularies (`{ value, label, count }`); counts on their own endpoint when paging shouldn't refetch them.
- Read models named for the screen they serve; write bodies of their own.
- Per endpoint: method, path, query, body, response, types, nullability, validation, pagination, every error with
  exact copy, permission key, tenant scope, the source of each field.

## 3. Propose the small version

Only what the current screens read. Name what you cut and why. A field the design wants that nothing stores is
either a storage change to raise (`db-design`) or dropped: never invented. Record each real choice under
**Decisions**, anything unsettled under **Open**.

## 4. GATE

Write `docs/api/<resource>.md` with `Status: proposal`, then stop. It becomes the surface both sides build to once
approved.

## 5. After approval

Schemas in `packages/<app>-schemas` first, then `backend-feature` and `frontend-feature`. Mark the doc `applied` as
it gets built, and keep it current.
