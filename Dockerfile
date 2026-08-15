# syntax=docker/dockerfile:1

# AirScope — MikroTik frequency analyzer
#
# Multi-stage build producing a small, non-root image around Next.js
# standalone output. The server holds RouterOS API sessions in memory, so
# run a SINGLE replica per site: two instances would each open their own
# scan / frequency-monitor stream and fight over the same radio.

ARG NODE_VERSION=22-alpine

# ── deps: install once, cached until the lockfile changes ───────────────
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
# node-routeros is plain JS, but Alpine's musl still wants this shim for
# some prebuilt Node addons pulled in by the toolchain
RUN apk add --no-cache libc6-compat
# the glob keeps the build working if a tarball ships without a lockfile.
#
# Tailwind v4 loads native binaries (oxide, lightningcss) and npm records
# only the current platform's in the lockfile — one generated on Windows
# would leave `npm ci` here with no musl build and fail at `next build`.
# package.json therefore declares the linux-musl variants as explicit
# optionalDependencies; they must be bumped together with tailwindcss.
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# ── builder: compile the app ────────────────────────────────────────────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ── runner: only what the server needs at runtime ───────────────────────
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -g 1001 -S nodejs \
 && adduser -S -u 1001 -G nodejs airscope

COPY --from=builder /app/public ./public
# standalone already contains the traced node_modules and server.js
COPY --from=builder --chown=airscope:nodejs /app/.next/standalone ./
COPY --from=builder --chown=airscope:nodejs /app/.next/static ./.next/static

USER airscope
EXPOSE 3000

# busybox wget ships with the alpine base
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
