# Deploying

The API image runs with `NODE_ENV=production`, and the in-memory store refuses to start there: pick and wire a
database first (`docs/database.md`), or the containers exit at boot with that message.

Dev and prod run on one server, each in its own directory with its own compose project. GitHub Actions deploys
(`deploy-dev` on a push to `dev`, `deploy-prod` on a push to `main`); everything below is done by hand, once.

| | dev | prod |
|---|---|---|
| Directory | `~/dev-app` | `~/prod-app` |
| Compose file | `deploy/dev/compose.yaml` | `deploy/prod/compose.yaml` |
| Ports (127.0.0.1) | 4001 web-api · 4002 web | 5001 · 5002 |

Each workflow builds every app's image (`apps/<app>/Dockerfile`), pushes it to `ghcr.io/<owner>/<repo>/<app>`
tagged with the branch and the commit sha, runs migrations, then copies the compose file to the server and runs it
pinned to that sha.

## 1. The server

Docker with the compose plugin. A reverse proxy on the host terminates TLS and forwards each domain to its
127.0.0.1 port (the web container already forwards `/api/*` to its API, so the app needs one domain). The API
trusts `X-Forwarded-For` only from private hops (`app.setup.ts`): the proxy must replace, not append to, any
`X-Forwarded-For` the client sends, or rate limits can be dodged.

## 2. `secrets.env`

In `~/dev-app/` and `~/prod-app/`, never in git. The full list is each compose file's header and
`apps/*-api/src/common/env.ts`; secrets are `openssl rand -hex 32`. Prod gets its own, never dev's.

## 3. Repo secrets

`SSH_HOST`, `SSH_USER`, `SSH_KEY` (a private key whose public half is in the server user's `authorized_keys`),
`SSH_KNOWN_HOSTS` (`ssh-keyscan <host>`), and `DEV_MIGRATION_DATABASE_URL` / `PROD_MIGRATION_DATABASE_URL` once
there is a database.

## 4. Order of a release

Deploy the API before the web app, and keep API changes additive for a release (add the new field or endpoint,
remove the old one later): an open tab can be one build behind for a few minutes. A change an old build can't
handle bumps `CLIENT_VERSION` (docs/api-contracts.md › Breaking changes).

## Rolling back

On the server: put an older sha in `~/<env>-app/.env` (`IMAGE_TAG=…`) and `docker compose up -d`.

Images from the last week are kept on the server, so that needs nothing else. For an older one, compose has to pull
it again, and the login the deploy left behind has expired: first `docker login ghcr.io -u <github-user>` with a
personal access token that has `read:packages` (only needed when the images are private).
