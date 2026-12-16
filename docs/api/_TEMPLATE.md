# <Resource> contract

Status: proposal | approved | applied. Implemented by `apps/<app>-api/src/<module>/`, schemas in
`packages/<app>-schemas/src/<resource>/`.

## Scope

What screens read and write this, and what is deliberately left out.

## Part A: list reads

### `GET /<resources>`

- Permission: `<resource>.view`. Tenant scope.
- Query: `page`, `limit`, filters (name, type, validation).
- Response: `{ items: <Resource>ListItemDto[], count }`, ordered by …

| Field | Type | Null? | Source | Notes |
|---|---|---|---|---|

Errors: 401, 403, 422 (bad query).

## Part B: detail reads

## Part C: writes

### `POST /<resources>`

- Permission: `<resource>.add`. Body: `<Resource>WriteDto` (fields, validation). → 201 the item.
- Errors, with exact copy: 422 `{ fieldErrors: { name: '…' } }` …

## Decisions

| # | Decision | Why |
|---|---|---|

## Known limits

## Open
