# Database

The template ships **no database**. `apps/web-api/src/database/` is an in-memory store behind the same seam a real
one uses, so the conventions, the example and its tests all work today. Pick one of the two options below when a
project starts (the `new-project` skill walks it), and record the choice in `DECISIONS.md`.

## The seam

Only three things know how data is stored, so only they change when the database does:

| File | Role | In-memory today |
|---|---|---|
| `database/database.ts` | `Database.withTenantContext(ctx, tx => …)` and `transaction(tx => …)`; the `Tx` type | a snapshot/restore transaction over Maps |
| `database/records.ts` (→ schema files) | the stored shape of each table/collection | TypeScript interfaces |
| `<module>/repositories/*.ts` | every query | array filters |

Services, mappers, controllers, contracts, the web app and every test stay as they are. Repositories keep their
method names and return shapes; only their bodies change.

## Conventions (any database)

- **Ids**: UUIDv7 made in code (`uuidv7()`), never by the database. Human-facing codes (`INV-2026-0042`) are separate
  columns, allocated from a counter row, never `max() + 1`.
- **Tenancy**: every tenant-owned table carries `tenant_id` (`tenantId`), filtered explicitly in every query. Only
  the tenant table and global catalogues don't.
- **Timestamps**: `created_at`, `updated_at` on everything; `created_by`, `updated_by` on what a person edits. Stored
  in UTC (`timestamptz` / `Date`), rendered in the tenant's timezone. Leave the repository as ISO strings.
- **Deletes**: soft delete (`deleted_at`) on master data. Transactional rows are cancelled or voided, never deleted.
  Unique indexes count live rows only (`where deleted_at is null` / a partial filter expression), or a deleted row
  burns its name forever.
- **Erasure requests** (privacy laws let a person ask for their data to be removed): anonymise, don't delete. Blank
  the personal fields (name, email, phone, address, free text they wrote), set `anonymised_at`, keep the row and
  its id so orders, invoices and records still add up. Name in each table's doc which columns are personal.
- **Closed vocabularies** (`status`) are text + a CHECK constraint (Postgres) or an `enum` validator (Mongo), never a
  Postgres enum type; mirror them as a string union in TypeScript. A vocabulary that grows per module (event types)
  gets no constraint, only one exported code constant.
- **Foreign keys** `on delete restrict`, never cascade.
- **Snapshots**: a transactional row copies the master data it describes (a price, a name) instead of resolving it
  through a mutable parent, so closed records never change retroactively.
- **Money**: integer minor units + a currency code.
- **Concurrency**: a contended allocation (the last seat, the next number) takes a lock on the thing contended,
  inside the transaction (`pg_advisory_xact_lock`, `select … for update`), with the unique index as backstop.
- **Status is derived** where the columns already say it (`ended_at` set ⇒ done); a stored status is for facts no
  timestamp implies.
- **Naming**: snake_case tables and columns in SQL, camelCase in TypeScript (the ORM maps); singular table names.
- **Indexes follow the queries.** Every column a list filters or sorts on is in an index that starts with
  `tenant_id`; every foreign key has one. Write the index in the same migration as the query that needs it, and
  list both in the table's doc.
- **No query per row (N+1).** A list that needs related data fetches it in one query (a join, `inArray(ids)`,
  `$in`), never one query per item in a loop. A page of 25 rows is at most a handful of queries, whatever the size.
- **Every list is bounded.** `limit` is capped by the contract (`paginationQuerySchema`, max 100); a repository
  never returns an unbounded `select *`. An export or a report that needs everything streams or batches.
- **Select what you return.** Name the columns; never load whole rows (or whole documents) to use two fields.
- **One doc per table** in `docs/database/<table>.md` (`_TEMPLATE.md`), written before the migration.

## Option A: Postgres + Drizzle (relational data, reports, row-level security)

Add `packages/db` (`@repo/db`, server-only; add it to the browser apps' `noRestrictedImports` in `biome.json`):

```
packages/db/
  drizzle.config.ts
  src/schema/_columns.ts     # id (uuid, $defaultFn(uuidv7)), tenantId, timestamps, deletedAt helpers
  src/schema/<table>.ts      # one file per table; doc comment names the screens that use it
  src/schema/index.ts
  src/client.ts              # pg Pool from DATABASE_URL, drizzle(pool, { schema, casing: 'snake_case' })
  src/tenant-context.ts      # withTenantContext
  src/migrations/            # drizzle-kit generate; never edited by hand once applied
  src/seed.ts
  rls.sql, grants.sql        # policies and grants, re-applied by a script
```

- `Database.withTenantContext` becomes a transaction that first runs
  `select set_config('app.tenant_id', $1, true), set_config('app.account_id', $2, true)`. `Tx` is the Drizzle
  transaction type. Repositories use the query builder (`tx.select({ id: item.id, … }).from(item).where(and(eq(item.tenantId, tenantId), isNull(item.deletedAt)))`),
  never `select *`, and alias every column to camelCase. Raw `tx.execute` loses the row type: avoid it, or alias.
- **Roles**: the schema owner runs migrations, `rls.sql`, `grants.sql` and the seed; the API connects as a role that
  owns nothing, so RLS applies to it. Two URLs: `MIGRATION_DATABASE_URL` and `WEB_API_DATABASE_URL`.
- **RLS**, one of three patterns per table: tenant (`using (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid)`
  for all commands), read-only to the app (`for select`), append-only (`select` + `insert`, for logs). The
  `nullif` is required: an unset local setting is `''`, and `''::uuid` throws. RLS never supplies a value; inserts
  still pass `tenant_id`. Before a tenant is known (sign-in), read through `security definer` functions.
- **Unique violations**: catch Postgres `23505` in the repository (`error.cause?.code`, Drizzle wraps it) and
  `throw new UniqueViolation(error.cause.constraint)`. Or `insert … on conflict do nothing returning …` and throw
  when no row comes back. Services keep catching outside the transaction.
- Local: a `docker-compose.postgres.yaml` (Postgres, UTC, a named volume) plus an init script creating the runtime
  role. `pnpm db:setup` = migrate + rls + grants + seed.

## Option B: MongoDB + Mongoose via `@nestjs/mongoose`

- `DatabaseModule` imports `MongooseModule.forRootAsync({ useFactory: () => ({ uri: env.mongodbUri }) })` and
  registers each model with `MongooseModule.forFeature`. Schemas live in `src/database/schemas/<collection>.schema.ts`
  (`@Schema({ timestamps: true, collection: '<name>' })`), with `_id` as a UUIDv7 string (`default: uuidv7`).
- `Database.transaction` becomes `connection.transaction((session) => fn({ session }))` (inject the connection
  with `@InjectConnection()`); `Tx` is `{ session: ClientSession }`. MongoDB re-runs the callback on transient
  errors, so only database calls go inside it: an email, a payment call or a queue message is sent after it
  returns. Repositories inject their models and pass `{ session: tx.session }` to every call.
  Transactions need a replica set (a single-node one locally).
- Tenancy has no database backstop: every query includes `tenantId`, and every index that serves a tenant query
  leads with it. Add a Mongoose plugin that throws when a query on a tenant collection lacks `tenantId`.
- Unique live names: a unique index with `partialFilterExpression: { deletedAt: null }` and a collation
  (`{ locale: 'en', strength: 2 }`) for case-insensitivity. Map `E11000` to `UniqueViolation(<index name>)`.
- `lean()` reads, and select only the fields the caller needs; map `_id` to `id` in the repository.
- `WEB_API_MONGODB_URI` in `env.ts`; a `docker-compose.mongo.yaml` for local.

## Tests and CI with a real database

- Specs run against a throwaway database (`<name>_test`) that Vitest's `globalSetup` drops and recreates (and
  migrates and seeds) once per run, and that refuses any other name. Never the dev database. `test-env.ts` builds
  its URLs; it never reads the real `.env`'s URLs.
- Specs run one file at a time (`fileParallelism: false`), each starting from a reset seed (`resetDatabase()`).
- CI adds the database as a service container in `.github/workflows/ci.yml`, and the deploy workflows' `migrate`
  job runs migrations before the new images go live.
