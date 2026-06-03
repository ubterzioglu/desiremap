FROM oven/bun:1-slim AS base

RUN apt-get update -qq && apt-get install -y ca-certificates wget && rm -rf /var/lib/apt/lists/*

FROM base AS deps
WORKDIR /app

# Copy package management files
COPY package.json bun.lock ./

# Install dependencies
RUN bun install --frozen-lockfile

FROM base AS builder
WORKDIR /app

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED=1

# Run the build script
# (The package.json build script already copies static & public folders to standalone)
RUN bun run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN groupadd --system --gid 1001 nodejs
RUN useradd --system --uid 1001 --gid nodejs nextjs

# The build script in package.json copies static and public to standalone
# So we can just copy the entire standalone directory
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/health" >/dev/null || exit 1

CMD ["bun", "server.js"]
