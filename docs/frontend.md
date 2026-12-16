# Frontend: how a feature is built

How `apps/web` is organised and the rules every feature follows. [`features/items/`](../apps/web/src/features/items/)
is the worked example: copy its shape.

## Folders

```
apps/web/
  mocks/                    # MSW: browser.ts, handlers.ts, http-error.ts, session-mock.ts, <resource>-mock.ts
                            #   Kept in step with the API, so the app runs and is tested without it. Alias @mocks/*
  public/mockServiceWorker.js
  test/                     # setup.ts, server.ts, render-app.tsx (renderApp, signIn), <feature>.test.tsx
  src/
    main.tsx, router.tsx    # router.tsx assembles the whole route tree by hand
    app/                    # app-route.tsx (root / access / shell / index), AppProviders, SessionSync
    components/             # app chrome only: AppLayout, AppSidebar, AppTopBar, AppPending, AppErrorState, AppNotFound
    hooks/                  # app-level hooks: useSessionQuery
    lib/                    # auth (token refresh), query-client, routes (path constants), nav-catalog, require-permission
    session/                # the session store, useSession, useAccess, Gate, useLogoutMutation. Import from '@/session'
    features/<name>/
      components/           # PascalCase.tsx: presentational pieces and dialogs
      constants/            # kebab-case.ts: labels, option lists, page sizes
      hooks/                # <name>QueryKeys.ts, use<Entities>Query.ts, use<Action><Entity>Mutation.ts
      pages/                # <Name>Page.tsx
      routes.tsx            # createRoute under shellRoute + beforeLoad permission guard + validateSearch
      schemas/              # <name>-form-schema.ts: the form's shape, not the wire's
      types/                # <name>-types.ts: DTOs re-exported under UI names
      utils/                # <name>-form.ts: form ↔ DTO mappers, fieldErrors mapping
```

Only create the subfolders a feature needs. Features have no `index.ts` barrel.

## Rules

1. **Feature boundaries.** A feature never imports another feature (Biome enforces it); code two features share
   moves to a `@repo/*` package. A feature imports only `@repo/*`, `@/session` and its own folder; its `routes.tsx`
   may also import `@/app/app-route`, `@/lib/routes` and `@/lib/require-permission`. Composition across features
   happens in `router.tsx`.
2. **Data.** Each feature has one `<name>QueryKeys` factory (`all`, `lists()`, `list(filters)`, `details()`,
   `detail(id)`, only what it needs). Reads wrap `useDataQuery`, writes wrap `useDataMutation`, both from
   `@repo/api-client`. Every `queryFn` / `mutationFn` returns `<schema>.parse(data)`: nothing unparsed leaves a
   hook. Paths are relative to `/api` (`apiClient.get('/items')`); JSON is camelCase.
3. **Lists.** A paginated list sends `{ page, limit, ...filters }` and gets `{ items, count }`, keyed on the filters
   including `page`, with `placeholderData: keepPreviousData`. Page-number pagination, never infinite scroll. The one
   exception: a large or public feed (a product catalogue, search results, an activity stream) may use a cursor,
   `{ limit, cursor? }` → `{ items, nextCursor }` with no `count` and "Load more", because counting millions of
   rows on every page is slow. The contract says which. A
   small catalogue (tens of rows) may return a bare array and be searched on the client. Search, filters, sort and
   page live in the URL (`validateSearch` in `routes.tsx`, read with `<route>.useSearch()`); the search box shows
   each keystroke and the URL follows 300ms after typing stops.
4. **Mutations** are called with `await mutateAsync()` inside `try/catch`, never `.mutate()` (it can't be awaited,
   so nothing can follow it: closing a dialog, a toast, navigating). On success invalidate `<name>QueryKeys.lists()`,
   or `setQueryData` when the response is the whole entity. When a 409/404 means the row on screen was stale, refetch.
5. **Errors.** A read hook puts a failure in `error`; the page renders `ErrorState` with retry. In a mutation's
   catch: `toApiError(e)`. If `isValidationError`, map each `fieldErrors` key from wire to form name
   (`utils/<name>-form.ts` › `toFormErrors`) and `setError`. A key with no input, an empty `fieldErrors`, or any
   other error → `toast(apiError.message)`. **Save never fails silently.** Server copy is shown as is.
6. **Forms.** react-hook-form + `zodResolver` + `FieldBlock`, `mode: 'onTouched'`: an error shows once the field is
   left (or on submit), never while typing it the first time. `register` for native inputs, `Controller` for the
   rest. The form schema lives in the feature's `schemas/`, the wire schema in `@repo/<app>-schemas`, and `utils/`
   maps between them. Never send `getValues()` as is. A dialog form mounts only while open, keyed by the record,
   so each opening starts fresh.
7. **Permissions**, three layers; none replaces the API's own check:
   - `nav-catalog.ts` hides the link (`permission`).
   - The route's `beforeLoad` calls `requirePermission('<resource>.view')`: a typed URL ignores the sidebar.
   - Every write control is gated with `useAccess().can('<resource>.add|edit|delete')`, combined with any record
     rule. **The page computes these booleans once and passes them down as props.** A child never re-derives them,
     and record state alone (`status === 'active'`) is never a permission.
   Prove it in both directions: take the key off a role in `mocks/session-mock.ts`, see the control go, put it back.
8. **Naming.** Wire DTOs `<ReadModel>Dto`; form values `<Feature>FormValues`; UI aliases (`Item`) are re-exports of
   DTOs, never copies. Hooks and handlers use plain verbs (`get`, `create`, `update`, `delete`), matching the API.
9. **Client state.** Start with `useState` or a URL search param. zustand only for the session or for state that
   crosses features (in `src/lib/`).
10. **The session holds only what changes on sign-in or a role change** (`GET /me`). Anything that moves during the
    day (counts, unread badges) is its own query.
11. **UI.** Use `@repo/ui` as it is, styled with token classes only (`bg-surface`, `text-fg-muted`, `h-control-md`).
    Never raw hex or Tailwind's default palette (it's switched off). See `design-system.md`.
12. **Dates and times** come as ISO UTC strings and are formatted with `@repo/utils`, never `toLocaleString()`.
    Which zone: a time tied to a place (a flight's departure, a hotel check-in, a class at a campus) is shown in
    **that place's zone**, which the contract sends beside it (`departsAt` + `departureTimezone`). Everything else
    uses `session.tenant.timezone`. A customer-facing app may use the viewer's zone for their own activity
    ("ordered at"). The server never sends pre-formatted dates. The display formats (English, 12-hour clock by
    default) live once in `packages/utils/src/date/format-date.ts`: set them there per project, never per screen.
13. **Tests.** `pnpm test:web`. A test signs in through the UI (`signIn`), never by seeding the session store.
    `renderApp` gives each test a fresh router; assert the location on it. Override a handler with `server.use(...)`
    for error paths, never by editing the mock. Assert rows `within(screen.getByRole('table'))`: toasts repeat names.
14. **Accessibility.** Every control has a visible label or an `aria-label` (an icon-only button always does).
    Anything clickable is a `<button>` or `<a>`, never a `div` with `onClick`, so it works from the keyboard.
    Dialogs, menus and popovers come from `@repo/ui`, which already traps and returns focus: don't hand-roll them.
    Images carry `alt` (empty for decoration). Colour is never the only signal: a status also has text. Tests query
    by role and accessible name (`getByRole('button', { name: 'Save' })`), which keeps this honest.

## Never use

Each of these has a house replacement. Reaching for one is drift, even when it works.

| Never | Use instead |
|---|---|
| `fetch` / `axios` in a component or hook | `apiClient` inside a feature hook (`useDataQuery` / `useDataMutation`). The one exception is `lib/auth.ts`, explained there |
| Fetching inside `useEffect`, or server data in `useState` | `useDataQuery`; TanStack Query owns server state |
| Redux, React Context or zustand for server data | TanStack Query. zustand is for the session only (rule 9) |
| `localStorage` / `sessionStorage` for tokens or session | The access token in memory, the refresh token in its httpOnly cookie |
| `.mutate()` | `await mutateAsync()` in `try/catch` (rule 4) |
| Unparsed responses, `as SomeDto` casts on API data | `<schema>.parse(data)` in the hook |
| Hand-built URLs with `?page=` strings, `window.location` | `navigate({ search })` and `<route>.useSearch()` |
| Infinite scroll on an admin list | Page numbers (rule 3) |
| `moment`, `dayjs`, `toLocaleString()` on dates | `@repo/utils` formatters in the tenant timezone (rule 12) |
| Another component library, raw Radix, inline `style={{}}`, hex colours | `@repo/ui` and token classes (rule 11) |
| `console.log` left in committed code | Nothing; remove it |
| `any`, `@ts-ignore`, `!` to silence a type | Fix the type, or parse with zod |

## A new feature, in order

1. **The contract** in `packages/web-schemas/src/<resource>/<resource>-schemas.ts`, endpoints and status codes in its
   doc comment; export it from `index.ts`. No contract yet → the `api-contract` skill first.
2. **The mock**: `mocks/<resource>-mock.ts` (data + `reset…Mock()`, called in `test/setup.ts`) and handlers in
   `mocks/handlers.ts` that parse with the same schemas and answer the contract's 401/403/404/409/422 with the API's
   exact copy.
3. **The path** in `lib/routes.ts` and a nav entry in `lib/nav-catalog.ts` (with `permission`). New permission keys
   also go in `mocks/session-mock.ts` (and the API's `PERMISSIONS` and seed).
4. **The feature folder**, as above, with `routes.tsx` guarded by `requirePermission`.
5. **Its route** in `router.tsx` under `shellRoute`.
6. **The screen test** `test/<feature>.test.tsx`: the list renders, each write's success toast, a client-side
   validation message, a server 422 under its field (`server.use`), a 409 where the contract has one, the
   load-error state, and a role without the keys seeing no write controls.
7. **The backend side** follows `backend.md`. When the endpoint lands, keep the mock; change endpoint, e2e spec, mock
   and screen test together from then on.

## Worked example: `features/items/`

| File | Shows |
|---|---|
| `routes.tsx` | `beforeLoad` permission guard; `validateSearch` (zod, `.catch`) for `q` and `page` |
| `hooks/itemQueryKeys.ts` | The key factory |
| `hooks/useItemsQuery.ts` | Paginated read, parsed, `keepPreviousData` |
| `hooks/useCreate/Update/DeleteItemMutation.ts` | Writes; the id travels in the variables; lists invalidated; refetch on 422/409/404 |
| `types/item-types.ts` | DTOs re-exported under UI names |
| `schemas/item-form-schema.ts`, `utils/item-form.ts` | Form schema and copy; `toFormValues` / `toWritePayload` / `toFormErrors` |
| `components/ItemsTable.tsx` | `DataTable` columns, server paging; write controls arrive as `canEdit` / `canDelete` |
| `components/ItemFormDialog.tsx` | Add and Edit in one dialog: react-hook-form + `FieldBlock` + `Controller`; 422 → field, rest → toast |
| `components/DeleteItemDialog.tsx` | `ConfirmDialog`; the server's 409 shown as is |
| `pages/ItemsPage.tsx` | Permissions decided once; search box → debounced URL; loading / error / empty states |
| `test/items.test.tsx` | Every case step 6 asks for |

## Deploys reach open tabs

nginx serves `index.html` with `no-cache` and hashed `/assets/*` for a year, so a reload gets the new build. The API
sends `X-Min-Client-Version` on every response; when it's above this build's `CLIENT_VERSION`, `main.tsx` shows a
"A new version is ready." toast with Reload. Deploy the API before the apps and keep API changes additive for a release.
