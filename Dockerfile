# syntax=docker.io/docker/dockerfile:1
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* .npmrc* ./
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi


# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app

# Define build arguments in the builder stage
ARG NEXT_PUBLIC_SERVER_API_URL
ARG NEXT_PUBLIC_API_URL
# ENV for app features
ARG NEXT_PUBLIC_ENV
ARG NEXT_PUBLIC_SITE
# Specify possible values and default for NEXT_PUBLIC_SITE
# Allowed values: rallysite, bttb, local
# Default value: local
ARG NEXT_PUBLIC_SITE=local
RUN case "$NEXT_PUBLIC_SITE" in \
  rallysite|bttb|local) ;; \
  *) echo "ERROR: Invalid NEXT_PUBLIC_SITE value '$NEXT_PUBLIC_SITE'. Allowed: rallysite, bttb, local. Default: local" >&2; exit 1 ;; \
esac

# Set them as environment variables
ENV NEXT_PUBLIC_SERVER_API_URL=$NEXT_PUBLIC_SERVER_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_ENV=$NEXT_PUBLIC_ENV
ENV NEXT_PUBLIC_SITE=$NEXT_PUBLIC_SITE
# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN yarn build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone .next/standalone
COPY --from=builder --chown=nextjs:nodejs /app/public .next/standalone/public
COPY --from=builder --chown=nextjs:nodejs /app/.next/static .next/standalone/.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", ".next/standalone/server.js"]

