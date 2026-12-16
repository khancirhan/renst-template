# web: build the static app, then serve it with nginx as a non-root user.
# Build from the repo root (it needs the workspace packages):
#   docker build -f apps/web/Dockerfile -t web .

FROM node:24-alpine AS build
WORKDIR /repo
RUN corepack enable
# Download dependencies from the lockfile alone, so this layer stays cached until the lockfile changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile --filter "@app/web..."
# Vite bakes VITE_* in at build time: "true" makes an image that answers /api from mocks/ (no API needed).
ARG VITE_ENABLE_MOCKS=false
ENV VITE_ENABLE_MOCKS=$VITE_ENABLE_MOCKS
RUN pnpm --filter @app/web build

FROM nginxinc/nginx-unprivileged:alpine-slim
# The base image lags Alpine's security fixes; upgrading here picks them up on every build.
USER root
RUN apk upgrade --no-cache
USER nginx
COPY docker/nginx/spa.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
ENV API_UPSTREAM=http://host.docker.internal:3333
EXPOSE 8080
