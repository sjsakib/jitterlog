# My Coffee

Coffee shot tracker with local-first UX, optional Cloudflare cloud persistence, and passkey login.

## Tech Stack

- Frontend: React + Vite + TypeScript + Tailwind
- Local cache: IndexedDB via Dexie
- Cloud backend: Cloudflare Workers + D1
- Auth: Passkeys (WebAuthn)

## Local Development

### 1) Frontend dependencies

```bash
npm install
```

### 2) Worker dependencies

```bash
npm --prefix worker install
```

### 3) Create D1 database

```bash
wrangler d1 create coffee_db
```

Copy the generated database ID into `worker/wrangler.toml` in `database_id`.

### 4) Run schema migration

```bash
npm run db:migrate
```

### 5) Run API + app

In terminal A:

```bash
npm run worker:dev
```

In terminal B:

```bash
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` to the Worker at `http://127.0.0.1:8787`.

## Deploy to Cloudflare (Full App)

This deploys both frontend assets and API from one Worker.

### 1) Create D1 database (one-time)

```bash
wrangler d1 create coffee_db --config worker/wrangler.toml
```

Copy the returned `database_id` into `worker/wrangler.toml`.

### 2) Set passkey relying party

In `worker/wrangler.toml`:

- `RP_ID` must be your deployed hostname (for example `jitterlog.sakib.dev`)
- Keep `RP_NAME` as display text (for example `My Coffee`)

### 3) Apply schema to remote D1

```bash
npm run db:migrate:remote
```

### 4) Build and deploy

```bash
npm run deploy:cloudflare
```

### 5) Open your Worker URL

The site and API are served from the same origin, so passkeys and cookies work correctly.
# jitterlog
