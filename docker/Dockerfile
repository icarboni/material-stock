# syntax=docker/dockerfile:1
# Build context is the repository root (see docker-compose.yml: context: ..).

FROM node:22-alpine AS base
WORKDIR /app

# --- Install dependencies -------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# --- Build the app (also generates the Prisma client) ---------------------
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- Runtime image --------------------------------------------------------
FROM base AS release
ENV NODE_ENV=production

# node_modules from the build stage already contains the generated Prisma client.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY --from=build /app/package.json ./package.json
# Prisma schema + migrations are needed at runtime for `migrate deploy`/seed.
COPY --from=build /app/app/.server/material-stock/infrastructure/database/prisma \
  ./app/.server/material-stock/infrastructure/database/prisma
COPY docker/entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./entrypoint.sh"]
