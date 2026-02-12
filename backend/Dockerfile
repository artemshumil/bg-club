FROM node:22-bookworm-slim AS base
WORKDIR /app

# Install build tools for native modules (better-sqlite3)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY .env ./

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

# Ensure data directory exists
RUN mkdir -p /app/data
VOLUME ["/app/data"]

CMD ["node", "src/server.js"]


