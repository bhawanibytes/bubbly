# Build from the repository root: docker build -f fe/Dockerfile .
FROM node:24-alpine

WORKDIR /app

# Enable pnpm (version comes from "packageManager" in package.json)
RUN corepack enable

# Copy dependency manifests of the whole workspace
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY fe/package.json fe/
COPY ws/package.json ws/
COPY shared/package.json shared/

# Install only what the frontend and shared need
RUN pnpm install --frozen-lockfile --filter bubbly-frontend...

# Copy source code
COPY shared shared
COPY fe fe

# NEXT_PUBLIC_ values are written into the build
ARG NEXT_PUBLIC_BACKEND_URL
RUN pnpm --filter bubbly-frontend build

# Next.js default port
EXPOSE 3000

# Start Next.js server
CMD ["pnpm", "--filter", "bubbly-frontend", "start"]
