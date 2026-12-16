# API contracts

The contract is the agreement both sides build against: the Zod schemas in `packages/<app>-schemas`, with the
endpoints, permissions, status codes and copy in their doc comment. For anything non-trivial there is also a design
doc, `docs/api/<resource>.md` (`_TEMPLATE.md`), written and approved **before** any controller or screen exists
(the `api-contract` skill).

## The wire

- **No envelope.** A single entity's body *is* the DTO. A list is `{ items, count }` where `count` is every match,
  not the page. No `success` flag, no `data` key. A large or public feed may instead be cursor-paged:
  `{ items, nextCursor }` (`null` on the last page), no `count`; the cursor is opaque to the client and encodes the
  sort key plus `id`, so the query uses an index instead of `OFFSET` (`frontend.md` rule 3).
- **Errors**: a real HTTP status plus `{ code, message, fieldErrors? }`, `code` mirroring the status.
  `fieldErrors` is keyed by the wire field (`name`, `rows.0.label`), one message per field. `message` is copy for a
  person: the client shows it as is.

  | Status | When |
  |---|---|
  | 400 | malformed: a non-uuid id, unparseable JSON |
  | 401 | no token, an invalid one, a failed sign-in |
  | 403 | signed in but lacks the permission or the membership |
  | 404 | absent, deleted, **or another tenant's** (never 403 for those) |
  | 409 | a rule blocks this write right now ("is in use", "changed meanwhile"): the message says what to do |
  | 422 | validation, duplicates: with `fieldErrors` |
  | 429 | throttled |

- **Pagination**: page number. Request `{ page, limit, ...filters }` (`paginationQuerySchema`, `limit` ≤ 100),
  response `{ items, count }`. Never cursors, never infinite scroll. A small catalogue may be a bare array.
- **JSON is camelCase.** Dates are `YYYY-MM-DD`, times `HH:mm`, instants ISO UTC strings. Money in minor units.
- **Writes**: POST creates (201 + the item), PATCH sends the whole write body (200 + the item), DELETE is 204.
  A request DTO is its own `<thing>WriteSchema`, never a response DTO reused.

## Field rules

- **Send raw values; the client composes.** A field traces to a stored column: `dateOfBirth`, not `age`; the
  address parts, not a joined line. Nothing presentational ("Today, 10:30 AM"): the client formats in the tenant's zone.
- **Except a rule the server already owns.** When a predicate is defined in a query (is this overdue?), send the
  boolean rather than re-implementing it on the client.
- **Server-owned vocabularies**: a filter bar's options ship as `[{ value, label, count }]`, so adding one is a
  backend-only change. Counts that don't change with paging get their own endpoint.
- **Name schemas for the read model they serve** (`itemListItemSchema`, `itemDetailSchema`), never one shared
  `itemSchema`. Different screens need different shapes.
- **Permissions are on the server**; the session lists the caller's keys so the client can hide controls.

## Per endpoint, the contract states

method and path · query and body schema · response schema · each field's type and nullability · validation
rules · pagination and filters · every error status with its exact copy · the permission key · the tenant scope ·
where each response field comes from.

## Breaking changes and `CLIENT_VERSION`

`packages/<app>-schemas/src/client-version.ts` holds the oldest app build the API works with; the API sends it as
`X-Min-Client-Version` and an older build asks the person to reload. When you change a schemas package or a route,
decide whether a build made before the change still works:

- **Breaking (bump it, same commit)**: removing or renaming an endpoint or a field the app reads; changing a field's
  type or meaning; a new required request field; tighter validation; a value dropped from an option list; a value
  added to a list the app switches on with no fallback.
- **Not breaking (no bump)**: new endpoints, new response fields, new optional request fields, looser validation.

Prefer adding first and removing in a later release, so only the removal bumps. CI warns
(`scripts/check-client-version.mjs`) when a schemas package changes without a bump: a prompt to decide, not an error.
