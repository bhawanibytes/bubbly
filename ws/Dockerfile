# Build from the repository root: docker build -f ws/Dockerfile .

# uWebSockets.js needs glibc 2.38 or newer: Debian 13 (trixie), not 12 or Alpine
FROM node:24-trixie-slim AS build

WORKDIR /app

# Enable pnpm (version comes from "packageManager" in package.json)
RUN corepack enable

# Copy dependency manifests of the whole workspace
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY fe/package.json fe/
COPY ws/package.json ws/
COPY shared/package.json shared/

# Install only what the backend and shared need
RUN pnpm install --frozen-lockfile --filter ws...

COPY shared shared
COPY ws ws
RUN pnpm --filter ws build

# The build puts everything in one file, except uWebSockets.js
FROM node:24-trixie-slim

WORKDIR /app

COPY --from=build /app/ws/dist/server.cjs dist/
COPY --from=build /app/ws/node_modules/uWebSockets.js node_modules/uWebSockets.js

USER node

CMD ["node", "dist/server.cjs"]
