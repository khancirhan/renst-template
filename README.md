# App template

A monorepo starting point with the conventions already decided: folder structure, layering, naming, data
fetching, forms, permissions, errors, tests, CI and deploy. Domain-free and database-free; one worked example
(`items`) shows every convention end to end, front to back.

## Start a project

1. Copy this repo (GitHub "Use this template", or clone without history).
2. Ask Claude to run the **`new-project`** skill, or do it by hand: rename `app-template` / `@app/*` in the
   `package.json` files, pick the database (`docs/database.md`), set the brand in `design/tokens/tokens.json`
   and run `pnpm tokens`, replace `<owner>/<repo>` in `deploy/*/compose.yaml`.
3. `pnpm install`, `cp .env.example .env`, `pnpm check`.
4. Build features with the skills in `.claude/skills/` (see `CLAUDE.md`). Delete the `items` example once the
   first real resource exists, or keep it as the reference until then.

## Run it

```sh
pnpm install
cp .env.example .env
pnpm dev:web          # http://localhost:3001, answers /api from mocks (apps/web/.env.development)
pnpm dev:web-api      # http://localhost:3333/api; set VITE_ENABLE_MOCKS="false" in apps/web/.env.development.local to use it
```

Sign in with `admin@example.com` (every permission), `member@example.com` (view only) or `other@example.com`
(another tenant). Password: `password123`. The same accounts exist in the API seed and the web mocks.

## Layout

```
apps/
  web/                 Vite + React SPA: features/, mocks/ (MSW), test/
  web-api/             NestJS API: one folder per module, test/ (e2e)
packages/
  web-schemas/         Zod contracts shared by web and web-api (+ CLIENT_VERSION)
  api-client/          axios client, token refresh, TanStack Query hooks, ApiError
  nest-common/         AppError, AllExceptionsFilter, ZodBody / ZodQuery / ZodResponse
  ui/                  the design system (shadcn structure, token styles)
  utils/               pure helpers (dates in a timezone, initials, plural)
design/tokens/         tokens.json → CSS variables + Tailwind theme (pnpm tokens)
docs/                  the conventions (start at docs/ARCHITECTURE.md)
prompts/, .claude/     the AI working agreement, prompts and skills
deploy/, docker/       compose files for dev/prod, nginx for the SPA
scripts/               check-tests, check-client-version (CI)
```

## Commands

| | |
|---|---|
| `pnpm check` | everything CI runs: test check, lint, typecheck, build, tests |
| `pnpm test:web` / `pnpm test:web-api` | one app's tests |
| `pnpm format` | Biome format + lint fixes + import sorting |
| `pnpm tokens` | regenerate the token CSS/TS from `design/tokens/tokens.json` |
| `pnpm ui:fetch <name>` | download a shadcn component as reference source into `packages/ui/.shadcn/` |
| `pnpm ui:check` | fail on classes the theme doesn't define |
| `docker compose up -d --build` | every app as a container |
