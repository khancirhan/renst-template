# Backend: how an endpoint is built

How `apps/web-api` (NestJS) is organised. Copy [`src/item/`](../apps/web-api/src/item/) for a new resource. The
contract rules are in `api-contracts.md`, storage in `database.md`, the screen side in `frontend.md`.

Local: `cp .env.example .env`, `pnpm dev:web-api` (port 3333, everything under `/api`). Seed logins: `README.md`.

## Layout

```
apps/web-api/src/
  main.ts, app.module.ts     # load-env first, then reflect-metadata; every module registered in app.module.ts
  app.setup.ts               # prefix 'api', helmet, cookie-parser, AllExceptionsFilter, X-Min-Client-Version
  common/                    # no domain knowledge: env.ts, load-env.ts, utils/ (clock, uuid)
  database/                  # the storage seam (database.md): Database, records, seed, UniqueViolation
  auth/                      # tokens, sign-in, the two global guards, CurrentContext, /me, PERMISSIONS
  health/                    # GET /health (public)
  <module>/                  # e.g. item/
    <module>.module.ts
    controllers/ services/ repositories/ mappers/ [constants/ types/ utils/]
apps/web-api/test/
  test-env.ts                # the env every spec runs with; never the real .env
  support/                   # app.ts (createTestApp), auth.ts (login, accessToken, bearer)
  <module>.e2e-spec.ts       # one spec file per module folder (pnpm test:check)
```

Imports: `@/` across modules, relative within one. The API imports `@repo/nest-common`, `@repo/<app>-schemas` and
`@repo/utils` only.

## Rules

1. **Module layout is grouped by kind, always**, even for a folder holding one file. Class names singular, routes
   plural: `ItemController` serves `@Controller('items')`. Services, repositories and mappers are `@Injectable()`
   classes registered in the module's `providers`; no bare exported functions for collaborators (pure helpers in
   `utils/` are the exception).
2. **Four layers, and what each may know.**

   | Layer | May know | Must not |
   |---|---|---|
   | Controller | HTTP, guards, `@RequirePermission`, Zod decorators | rules, storage |
   | Service | orchestration: transactions, repository calls, `AppError` | request objects, table/column names |
   | Repository | storage: tables, columns, queries, the driver | the wire contract, HTTP |
   | Mapper | row → DTO, pure | I/O, decisions |

   The repository is the only layer that knows how data is stored (snake_case columns, collections, ORM types).
   It takes `tx` first, selects only the fields callers need, as camelCase, timestamps as ISO strings.
3. **Naming.** Controller and service methods are verb-first: `get*` for reads (throws if absent), `create`,
   `update`, `delete`, or a domain verb (`login`). Never a noun (`list`). Repository methods: `find*` (may return
   `null`), `count*`, `exists*`, `insert`, `update`, `softDelete`; the noun is not repeated (`insert`, not
   `insertItem`) unless it writes a different table. Private helpers: `toX(row)` pure mapping, `buildX(...)`
   assembles a query fragment, `withX(fn)` opens a scope. Row types are inferred, never hand-written:
   `type ItemRow = Awaited<ReturnType<ItemRepository['findPage']>>[number]`.
4. **Decorator stack, in this order:** `@Get/@Post/…` → `@HttpCode` (if not 200) → `@RequirePermission('<resource>.<action>')`
   (several keys = any one) or `@RequireMember()` → `@ZodResponse(schema)` (omitted for 204). Parameters:
   `@CurrentContext() ctx`, `@ZodBody(schema)`, `@ZodQuery(schema)`, `@Param('id', ParseUUIDPipe)`. Static routes
   before `':id'`.
5. **Guards are global** (`APP_GUARD` in `AuthModule`): a forgotten `@UseGuards` can't leave a controller open.
   `@Public()` opts out (sign-in, health). `JwtAuthGuard` checks identity only; `PermissionsGuard` resolves the
   membership and keys per request (cached `WEB_API_PERMISSIONS_CACHE_TTL_SECONDS`) and **fails closed**: a route
   with no rule is a 403.
6. **Tenancy.** `tenantId` and `accountId` come **only** from the verified access token (`ctx`), never from a body,
   query or header. Every tenant-owned read and write runs inside `database.withTenantContext(ctx, tx => …)` **and**
   filters `tenantId` explicitly in the repository (row-level security, when there is any, is a backstop, not the
   filter). Every insert passes `tenantId`. Another tenant's row is invisible: 404, never 403.
7. **Errors.** Throw `AppError.badRequest|unauthorized|forbidden|notFound|conflict|unprocessable`.
   `AllExceptionsFilter` is the only place that shapes a response: `{ code, message, fieldErrors? }`. No per-route
   try/catch that reformats. A unique-index violation is a 422 with `fieldErrors` keyed by the **wire** field: the
   repository throws `UniqueViolation(constraint)`, the service catches it **outside** the transaction (`item.service.ts`).
   A rule that blocks a write ("in use", "still active") is a 409 whose message says what to do instead.
8. **Contracts.** `@repo/<app>-schemas` is the one source for both directions. `@ZodBody`/`@ZodQuery` in,
   `@ZodResponse` out on every route: a response that drifts from its schema is a logged 500, never a 422.
   Copy (messages) is written for the person reading it, because the client shows it as is.
9. **Clock values are parameters.** "Today" and "now" are computed in the tenant's timezone in the service
   (`common/utils/clock.ts`), once per request, and passed to queries. Never `current_date` / `now()` in a query.
   A record tied to a place stores that place's IANA zone with it (`departure_timezone`), and its "today" uses it.
10. **One transaction is one connection.** Await queries in sequence; never `Promise.all` inside one `tx`.
11. **Ids** are UUIDv7 made in code (`common/utils/uuid.ts`). Soft delete (`deletedAt`) on master data;
    transactional rows are cancelled or voided, never deleted.
12. **Env.** Every variable is read once, validated in `common/env.ts` (zod), prefixed with the app (`WEB_API_…`).
    A missing or malformed value crashes at boot with its name. Secrets ≥ 32 characters.
13. **Logging.** Nest's `Logger`, one per class: `private readonly logger = new Logger(ItemService.name)`. Never
    `console.*`. `AllExceptionsFilter` already logs every 5xx with its stack; don't log again before rethrowing,
    and don't log 4xx (they are answers, not faults). Log what an operator needs to act on: a failed background
    job, an external call that failed, a security event (an account locked). **Never log** passwords, tokens,
    cookies, `Authorization` headers, whole request or response bodies, or personal data (names, emails,
    phone numbers, addresses). Log ids instead (`accountId`, `tenantId`, the row id).

## A new endpoint, in order

1. **The contract** in `@repo/<app>-schemas`, status codes and copy in the doc comment (`api-contracts.md`).
2. **Storage**: the record/table and its doc (`database.md`, the `db-design` skill for anything non-trivial).
3. **Permission keys** in `auth/constants/permissions.ts`, granted to the right roles in the seed.
4. **The module**: repository → mapper → service → controller; register it in `app.module.ts`.
5. **The e2e spec** `test/<module>.e2e-spec.ts`: the happy path; 401 with no token; 403 for a role without the key;
   404 for another tenant's row; 400 for a malformed id; 422 for a bad body and each duplicate; each 409; asserting
   the exact copy. Specs share one seeded database per file: use names no other test in the file depends on.
6. **The web mock** in `apps/<app>/mocks/handlers.ts`: same schemas, status codes and copy.
7. **`CLIENT_VERSION`** if the change breaks an older web build (`api-contracts.md`).

## Auth

```
POST /auth/login     { email, password, keepSignedIn } → { accessToken } + app_refresh cookie
POST /auth/refresh                                     → { accessToken }
POST /auth/logout                                      → 204, cookie cleared
GET  /me             (any member)                      → SessionDto
```

- The **access token** names the tenant (`tid`), lives 15 minutes, in memory on the client (never localStorage).
- The **refresh token** is the person, not a tenant: 12 hours, httpOnly `app_refresh` cookie, path `/api/auth`,
  `secure`, `sameSite: lax`; persistent only with "Keep me signed in". Refresh re-checks the account and membership.
- Roles and permissions are never in a token; they're resolved per request (rule 5). The cache TTL is the
  revocation lag.
- Sign-in: argon2id; an unknown email costs the same as a wrong password (a dummy verify) and gets the same message;
  5 wrong passwords lock the account for 15 minutes; `login` is throttled to 10 a minute per IP, the other auth
  routes to 60. `trust proxy` accepts `X-Forwarded-For` from private hops only.
- The client refreshes once on a 401 for any number of concurrent requests (`@repo/api-client`); a failed refresh
  sends the person to `/login`.
- **Several tenants per account** (not built): `findMemberships` already returns them all. Add
  `POST /auth/tenant { tenantId }` that issues an access token for that tenant after checking the membership,
  return the list from `login` instead of a token when there's more than one, send the tab's `tenantId` on refresh,
  and add a picker to sign-in and the sidebar's `SidebarSwitcher`.
- **Customer-facing sign-in** (shoppers, parents): locking the account lets anyone lock a stranger out by
  typing their email wrong five times. Count failures per email + IP instead (an IP that keeps failing is
  blocked; the owner signing in from home is not), keep the per-IP throttle, and never reveal whether an
  email has an account, on sign-in, sign-up or password reset. Staff apps keep the account lock.
- **Password changes** (not built): store `passwordChangedAt`, refuse tokens whose `iat` is older, in the guard's
  cache and on refresh.

## Tests

`pnpm test:web-api`. Specs boot the real `AppModule` through `createTestApp()` (throttling off unless asked) against
a freshly seeded database. Never hard-code ids: read them from responses. Send the refresh cookie as a `Cookie:`
header (it's `Secure`, so supertest's jar won't). With a real database, specs run against a throwaway test database
that global setup recreates, never the dev one (`database.md` › Tests).

## Traps already hit: don't rediscover them

- `Promise.all` inside one transaction → a `count` of 0 beside non-empty `items`. Sequential.
- A window function (`count(*) over ()`) is evaluated before `LIMIT`: use a separate count query.
- Raw SQL returns timestamps as strings, not `Date`; the ORM's column mappers don't run for it.
- Returning `null` from a handler emits an empty body; a nullable schema then rejects `''`. Write the response
  yourself for a genuinely nullable single entity.
- `@UseGuards(SomeGuard)` builds the guard in the *consuming* module's injector: export what it injects.
- Zod: `.partial()` before `.default()`; avoid `.required()` on a user-facing body (its message isn't a sentence).
- Load-bearing settings, don't "tidy" them: `verbatimModuleSyntax: false` in the API tsconfig, `useImportType: off`
  and `unsafeParameterDecoratorsEnabled` for the API in `biome.json`, SWC (not esbuild/oxc) in webpack and vitest.
