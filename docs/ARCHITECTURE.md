# Architecture

How the repo is shaped and why. The per-layer rules are in `frontend.md`, `backend.md`, `database.md` and
`api-contracts.md`; the numbered reasons are in `DECISIONS.md`.

## Shape

One pnpm monorepo. Apps come in pairs: a browser app and its API.

```
apps/<app>/          Vite + React SPA (web)
apps/<app>-api/      NestJS API serving /api/* (web-api)
packages/<app>-schemas/   that pair's wire contracts (web-schemas)
packages/api-client  packages/nest-common  packages/ui  packages/utils   shared by every pair
```

The browser calls `/api/*` **on its own origin**: Vite's dev server proxies it (`vite.config.ts`), and in
production the app's nginx forwards it (`docker/nginx/spa.conf.template`). No CORS, no API URL baked into a build.

## Dependency direction

```
apps/<app>        → @repo/api-client, @repo/ui, @repo/utils, @repo/<app>-schemas
apps/<app>-api    → @repo/nest-common, @repo/utils, @repo/<app>-schemas
@repo/ui          → @repo/utils
packages never import apps; apps never import each other
```

Biome enforces it (`biome.json` › overrides, `noRestrictedImports`): an API can't import browser packages, a web app
can't import `@repo/nest-common`, and **a feature never imports another feature**. Add the same overrides for
every new app.

## Packages ship raw TypeScript

No package has a build step or a `dist/`. Each exposes `./src/index.ts` through `exports`; the app's bundler
compiles it (Vite for the web, webpack + SWC for the API, see `apps/web-api/webpack.config.js` for why not
tsc/esbuild). There is no `@repo/*` path alias: packages resolve through pnpm's workspace links, so `exports` is
enforced and nothing deep-imports past an index. Each app owns its own `@/*` alias (and `@mocks/*` in a web app).
Packages use relative imports, never `@/`.

## Staff apps and customer-facing apps

`apps/web` + `apps/web-api` is a **staff app**: everyone who signs in is a member of a tenant (a business, school,
agency) and holds a role there. Most products also have people who are not staff: shoppers, travellers,
students, parents. They don't fit that model, so they never get bolted onto it.

- **One business, not many** (a single shop): it is still one tenant row. Nothing else changes.
- **Public pages** (a catalogue, search, a timetable): `@Public()` routes, read-only, rate-limited, returning only
  what anyone may see. They still filter by tenant, taken from the route or domain (`/shops/:slug`), never the body.
- **Customer accounts** (sign-up, orders, bookings, a parent's view): their own app pair (`store` + `store-api`,
  `portal` + `portal-api`, see below) with its own auth module: an account with no role, sign-up with email
  verification, its own cookie name and env prefix, and lockout per email + IP (`backend.md` › Auth). A
  customer's data is scoped by `customerId` from their token the way staff data is scoped by `tenantId`.
- Staff manage customers' data from the staff app, through staff endpoints and permission keys
  (`orders.view`), never by signing in as the customer.

## Adding an app pair

For an admin console, a customer app, a mobile web app…: copy `apps/web` → `apps/<x>`, `apps/web-api` →
`apps/<x>-api`, `packages/web-schemas` → `packages/<x>-schemas`; rename the package names, ports (`vite.config.ts`,
`.env.example` `<X>_API_PORT`), the env prefix (`<X>_API_…` in `src/common/env.ts`), the refresh cookie name if
they share a domain; add `dev:<x>` / `test:<x>` scripts, Biome overrides (each app may import only its own
schemas package), the deploy matrix and compose services. Pairs never share a schemas package: two apps scale
independently, so copy a shape rather than share it.

## Tooling

- **TypeScript 7**, strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax` (off in the API: Nest's DI needs
  type imports kept, see `apps/web-api/tsconfig.json`).
- **Biome** formats, lints and sorts imports: 4 spaces, single quotes, 120 columns, trailing commas. No Prettier,
  no ESLint. `.vscode/` makes the editor agree.
- **Vitest** for both apps; MSW for the web; supertest against the real Nest app for the API.
- **Node 24** (`.nvmrc`), **pnpm 10** (`packageManager`). pnpm blocks install scripts except those listed in
  `pnpm-workspace.yaml`.
- **Turborepo** (`turbo.json`) runs and caches `build`, `typecheck` and `test`; an unchanged task is replayed from
  `.turbo/`. A file outside an app and its packages that affects them goes in `globalDependencies`; an env variable
  a task reads (other than `VITE_*`) goes in its `env`. Otherwise a stale pass is replayed. To rerun everything:
  `pnpm exec turbo run build typecheck test --force`.
- **CI** (`.github/workflows/ci.yml`): test check, client-version warning, lint, typecheck, build, tests.
  On a PR, typecheck, build and tests run only for the apps the change reaches, directly or through a package
  (`CI_FILTER=...[<base>]`, which the root scripts pass to `turbo --filter`). A change outside `apps/`, `packages/`
  and `docs/`, a push, and both deploy workflows check every app. All three
  keep the Turborepo cache between runs. Deploy image builds use a per-app layer cache; Dockerfiles run
  `pnpm fetch` on the lockfile before copying the source, so that layer stays cached.
- **Deploy**: `deploy/README.md`.

## Naming

| Kind | Case | Example |
|---|---|---|
| Folders, and files that aren't components, pages or hooks | kebab-case | `item-form.ts`, `item-schemas.ts`, `nav-catalog.ts` |
| Components and pages | PascalCase | `ItemFormDialog.tsx`, `ItemsPage.tsx` |
| Hooks and query-key factories | camelCase | `useItemsQuery.ts`, `itemQueryKeys.ts` |
| API module folders | kebab-case, singular | `item/`, `user-role/` |
| API classes | singular, one resource per module | `ItemController`, `ItemService`, `ItemRepository`, `ItemMapper` |
| Routes | plural | `@Controller('items')`, `/items` |
| Wire DTO types | `<ReadModel>Dto`, named for what they model | `ItemListItemDto`, not `ItemDto` |
| Zod schemas | camelCase + `Schema` | `itemListItemSchema`, `itemWriteSchema` |
| Constants holding several entries | plural SCREAMING_CASE | `PERMISSIONS`, `NAV_CATALOG` |
| Permission keys | `<resource>.<view\|add\|edit\|delete>` | `items.edit` |

Name things for what they mean, not how they work: `updateActivity`, not `touchMemberRow`.
