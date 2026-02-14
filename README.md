# URL Shortener (NestJS Microservices)

A URL shortener built with NestJS microservices.  
It supports:

- creating short URLs
- redirecting short URLs to original long URLs
- tracking redirect analytics (`clickCount`, `lastAccessed`)
- read-through Redis caching on redirects

## Architecture

This repo is a Nest monorepo with an API gateway and three microservices communicating over TCP.

### Components

- `api-gateway`  
  HTTP entrypoint for clients.
  - `POST /urls/shorten` -> forwards to `url-shortener`
  - `GET /urls/:url` -> asks `url-redirect`, then emits analytics event

- `url-shortener`  
  Generates short IDs and persists URL mappings to Postgres via Prisma.

- `url-redirect`  
  Resolves short URL to long URL using read-through cache:
  1. check Redis
  2. on miss, fetch from Postgres
  3. cache result (TTL) and return

- `analytics`  
  Consumes `url-accessed` events and upserts analytics records.

- `libs/prisma`  
  Shared Prisma module/service for DB access.

- `libs/redis`  
  Shared Redis module/service used by redirect service.

### Data stores

- Postgres: URL mappings + analytics
- Redis: redirect cache

## Installation

```bash
pnpm install
```

## Environment Setup

Create a `.env` file in the project root:

```env
# API gateway HTTP port
API_GATE_WAY_PORT=3000

# Postgres connection string
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/url_shortener

# Redis connection string
REDIS_URL=redis://localhost:6379

# Instance id used by ID generator service
MACHINE_ID=1
```

## Database Setup

Run migrations and generate Prisma client:

```bash
pnpm dlx prisma migrate deploy
pnpm dlx prisma generate
```

For local development (if you want to create/apply new migrations):

```bash
pnpm dlx prisma migrate dev
```

## Run Services

Start each service in a separate terminal:

```bash
pnpm nest start url-shortener --watch
pnpm nest start url-redirect --watch
pnpm nest start analytics --watch
pnpm nest start api-gateway --watch
```

## API Quick Test

Create a short URL:

```bash
curl -X POST http://localhost:3000/urls/shorten \
  -H "Content-Type: application/json" \
  -d '{"longUrl":"https://google.com"}'
```

Use returned `shortUrl`:

```bash
curl -i http://localhost:3000/urls/<shortUrl>
```

You should receive a `302` redirect to the long URL.

## Test

```bash
pnpm test
pnpm test:cov
```
