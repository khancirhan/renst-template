# web-api (NestJS). Build from the repo root (it needs the workspace packages):
#   docker build -f apps/web-api/Dockerfile -t web-api .
# Runs on distroless Node: no shell or package manager, non-root user. Config comes from env vars
# (WEB_API_JWT_*…, see src/common/env.ts); the image ships no .env.

# Debian, not Alpine: the runtime is glibc, so argon2's native binding must be built against glibc too.
FROM node:24-trixie-slim AS build
WORKDIR /repo
RUN corepack enable
# Download dependencies from the lockfile alone, so this layer stays cached until the lockfile changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile --filter "@app/web-api..."
RUN pnpm --filter @app/web-api build
# Only the packages the bundle leaves as require() (this app's own dependencies), without dev deps.
RUN pnpm --filter @app/web-api deploy --prod --legacy /out

FROM gcr.io/distroless/nodejs24-debian13:nonroot
WORKDIR /app
ENV NODE_ENV=production
# Every API image listens on 8000 (the local `pnpm dev` port stays 3333); compose maps it to a host port.
ENV WEB_API_PORT=8000
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /repo/apps/web-api/dist ./dist
EXPOSE 8000
CMD ["--enable-source-maps", "dist/main.js"]
