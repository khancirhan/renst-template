---
name: change-impact
description: Use when changing something already built and shared across layers — adding/renaming/removing a column, table or collection, changing a contract field or response shape, "rename this field", "this endpoint should also return X". Maps the full ripple before editing anything.
user-invocable: true
---

# Change impact

A change to a stored field or a contract field is never local. The classic failure: change a response and forget
the client that parses it, which breaks at runtime, not at compile time, because the sides meet at a Zod schema.
**Map the blast radius first; edit nothing until the map is approved.** Read `prompts/WORKING-AGREEMENT.md` first.

## 1. Name the change in one line

What changes, from what, to what: a rename, a new field, a removal, a widened type, a nullability flip, a new
derived value, a changed rule.

## 2. Walk the chain, every link, by path (including links where nothing changes)

1. **Storage**: schema/record, migration, backfill for existing rows, indexes, `docs/database/<table>.md`.
2. **Contract doc**: `docs/api/<resource>.md`; did its Decisions already reject this?
3. **Schemas**: `packages/<app>-schemas`. Both sides parse here: a change here is a change to both.
4. **API**: repository select and inferred row type, mapper, service, controller, the e2e spec.
5. **Web**: hooks, types, form schema, `utils/` mappers, components, every place it's rendered or filtered.
6. **Mocks and screen tests**: `mocks/*-mock.ts`, `handlers.ts`, `session-mock.ts`, `test/*.test.tsx`.
7. **`CLIENT_VERSION`**: breaking for an older build? (`docs/api-contracts.md`)

Grep for the field name across the repo; don't reason about where it's used.

## 3. GATE: post the map, then stop

```
CHANGE
Change:    one line
Storage:   …            Contract:  …
Schemas:   …            API:       …
Web:       …            Mocks/tests: …
Breaking:  yes/no, and what breaks if the sides ship apart
Questions: …
```

## 4. After approval: edit in dependency order

storage → contract doc → schemas → API + spec → web + mocks + screen tests → `CLIENT_VERSION`. Keep the broken
intermediate state short. Then verify per the feature skills and post the REPORT.
