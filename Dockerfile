# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------
# Stage 1: Base image with pnpm and dependencies
# ---------------------------------------------------------------------
FROM node:22-alpine3.21 AS base

RUN apk add --no-cache libc6-compat
RUN npm install -g pnpm@12.5.1

WORKDIR /app

# ---------------------------------------------------------------------
# Stage 2: Install dependencies based on pnpm-lock.yaml
# ---------------------------------------------------------------------
FROM base AS deps

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# ---------------------------------------------------------------------
# Stage 3: Development target (with hot reload support)
# ---------------------------------------------------------------------
FROM base AS dev

ENV NODE_ENV=development
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 3000

CMD ["pnpm", "dev"]

# ---------------------------------------------------------------------
# Stage 4: Production builder
# ---------------------------------------------------------------------
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
RUN pnpm build

# ---------------------------------------------------------------------
# Stage 5: Production runner
# ---------------------------------------------------------------------
FROM base AS runner

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json

USER nextjs

EXPOSE 3000

CMD ["pnpm", "start"]
