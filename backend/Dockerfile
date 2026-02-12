FROM node:22-bookworm-slim AS base
WORKDIR /app

# Install build tools for native modules (better-sqlite3)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 build-essential \
    && rm -rf /var/lib/apt/lists/*

# Build stage - compile TypeScript
FROM base AS build
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Production stage
FROM node:22-bookworm-slim AS runtime
WORKDIR /app

# Install runtime dependencies only (no devDependencies)
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled files from build stage
COPY --from=build /app/dist ./dist

# Create data directory for SQLite database
RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "dist/server.js"]
