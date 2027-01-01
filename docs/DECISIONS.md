# Decisions

Numbered, with the reason. When another doc and this one disagree, this one wins. Add a decision with every new
convention; reverse one by striking it through and adding a new number that says what superseded it. Project
decisions continue the numbering after 44.

| # | Decision | Why |
|---|---|---|
| 1 | **pnpm monorepo, apps in pairs** (`<app>` + `<app>-api` + `<app>-schemas`) | One repo keeps contract, API and client in one commit; pairs scale independently, so they never share a schemas package. |
| 2 | **React + Vite SPA, TanStack Router with code-based routes** | No SSR need; the client is a pure consumer of the API. The route tree is readable in one file (`router.tsx`). |
| 3 | **NestJS API, served under `/api` on the app's own origin** | DI and decorators give one place for guards, validation and errors. Same origin: no CORS, no API URL in the build. |
| 4 | **Zod schemas shared by both sides**, parsed on every request and response | A contract break fails loudly at the producer (a logged 500) instead of as a broken screen. One source of truth. |
| 5 | **No response envelope; errors `{ code, message, fieldErrors? }` with the real status** | The body is the data; one error shape the client branches on with `is*` predicates. |
| 6 | **Page-number pagination** (`{ page, limit }` → `{ items, count }`) | Simple to reason about and to build pagers from; `count` gives the page count. |
| 7 | **Four API layers** (controller, service, repository, mapper), grouped by kind in every module | Each layer knows one thing; only repositories know storage, so the database can change without touching the rest. |
| 8 | **Storage behind a seam** (`Database`, repositories with `tx` first); no database chosen in the template | Drizzle/Postgres or Mongoose/Mongo is a per-project choice (`database.md`); everything else is the same. |
| 9 | **UUIDv7 ids made in code** | Time-ordered (index locality), nothing sequential exposed, the id is known before the write. |
| 10 | **Soft delete on master data; transactional rows are voided, never deleted** | Nothing an audit or a history points at disappears. |
| 11 | **Tenant id only from the verified token; filtered in every query; another tenant's row is a 404** | The only trusted source; RLS (if any) is a backstop; a 403 would confirm the row exists. |
| 12 | **JWT access token in memory + refresh token in an httpOnly cookie** | An injected script can't read either back later; a reload gets a new access token from the cookie. |
| 13 | **Permissions resolved per request, never in the token; global guards that fail closed** | A role change or suspension takes effect within the cache TTL; a forgotten decorator can't open a route. |
| 14 | **`<resource>.<view\|add\|edit\|delete>` keys, gated in three layers on the client** | Nav hides, the route guard redirects, each write control checks; the API checks regardless. |
| 15 | **TanStack Query through `@repo/api-client`** (`useDataQuery`/`useDataMutation`, one key factory per feature) | One way to fetch and cache; `retry: false` so failures show at once with a retry the person chooses. |
| 16 | **`mutateAsync` in `try/catch`, never `mutate`** | Only an awaited call can sequence the toast, the close and the navigation that follow. |
| 17 | **react-hook-form + zod; form schema ≠ wire schema; errors on touched** | Form copy and shape differ from the wire; mapping in `utils/` keeps both honest. |
| 18 | **Features are folders in the app; a feature never imports another** (Biome) | Features stay removable; shared code is promoted to a package on purpose. |
| 19 | **zustand only for the session (and rare cross-feature state)** | The session is read outside React (route guards, the API client); server state belongs to TanStack Query. |
| 20 | **Session holds only what changes on sign-in or role change** | Anything that moves during the day is its own query, refetched without re-reading who the person is. |
| 21 | **MSW mocks kept in step with the API, and the web tests run against them** | The app runs without the API, and every screen test exercises the real contract and copy. |
| 22 | **Tests are part of every change; `test:check` enforces a spec per module and feature** | Untested modules are how regressions ship; CI blocks the merge. |
| 23 | **`CLIENT_VERSION` + `X-Min-Client-Version`** | An open tab one build behind finds out it must reload instead of failing in odd ways. |
| 24 | **Design tokens as the only styling vocabulary**; Tailwind defaults off | Rebranding is one file; screens can't drift from the system. |
| 25 | **`@repo/ui` is shadcn structure, vendored as source** | Full control of the markup, no runtime dependency on a component library's styling. |
| 26 | **Biome for format, lint, import order and import boundaries** | One tool instead of Prettier + ESLint + a boundary checker. |
| 27 | **Packages ship raw TypeScript; apps bundle them** | No per-package build step; webpack + SWC for the API because Nest needs decorator metadata. |
| 28 | **Env validated with zod at boot, prefixed per app** | A misconfiguration fails at start with its name, not at first use. |
| 29 | **Clock values computed in the tenant's timezone and passed to queries** | The server's "today" differs from the tenant's near midnight; the bug is silent. |
| 30 | **Ask rather than guess; plan / ambiguity / report gates for AI work** (`prompts/WORKING-AGREEMENT.md`) | A question costs seconds; an invented field or pattern costs a refactor. |
| 31 | **A "Never use" list with a house replacement for each** (`frontend.md`) | "Use X" rules don't stop an AI reaching for a familiar Y that also works; a named ban with its replacement does. |
| 32 | **No new dependency without asking; added to the one package that uses it** | Every package is code we must update, audit and ship; most are a few lines or already installed. |
| 33 | **Conventional commit messages, typed branches, a PR checklist** | History reads by kind and scope; the checklist catches the steps a change most often forgets (mock, `CLIENT_VERSION`, docs). |
| 34 | **Nest `Logger` per class; never log secrets or personal data; 4xx not logged** | Logs are copied to more places than the database and kept longer; ids are enough to investigate. |
| 35 | **Indexes follow queries; no query per row; every list bounded** | These are the slowdowns that pass every test on seed data and appear only with real volume. |
| 36 | **Accessible by default: labels, real buttons, `@repo/ui` focus handling, role-based tests** | Retrofitting is far costlier than doing it per screen, and role queries make tests prove it. |
| 37 | **Customer-facing users get their own app pair and auth; staff stay tenant members** (`ARCHITECTURE.md`) | Bolting shoppers or parents onto staff roles is where permission bugs happen; the two have different sign-up, lockout and scoping. |
| 38 | **A time tied to a place is shown in that place's zone** (refines 29) | A flight leaving Tokyo at 10:00 must read 10:00 to everyone; the tenant's zone is only the default. |
| 39 | **Cursor pagination allowed for large or public feeds** (refines 6) | `count` and `OFFSET` get slow at millions of rows; back-office lists keep page numbers. |
| 40 | **Customer sign-in counts failures per email + IP, not per account** | An account lock lets anyone lock a stranger out; staff apps keep it. |
| 41 | **Erasure requests anonymise rows instead of deleting them** (refines 10) | Meets privacy law while keeping orders and records consistent. |
| 42 | **The in-memory store refuses to start in production** | It seeds demo accounts with a published password and forgets everything on restart. |
| 43 | **PR CI checks only affected apps; deploys build every image with a layer cache** | Faster PRs without per-app workflows, whose path lists go stale and whose skipped required checks block merges; one image tag per commit keeps deploy and rollback simple. |
| 44 | **Turborepo caches `build`, `typecheck` and `test`; `turbo` is installed at the root** (refines 32) | pnpm filters and orders tasks but reruns them all; caching keeps checks fast as app pairs are added. The root scripts run it, like Biome and TypeScript. No remote cache: CI keeps its own. |
