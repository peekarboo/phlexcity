# Phlexcity

Phlexcity will become a platform for discovering social events, buying tickets and taking part in
interactive communities. This repository is the **starting point only**. It holds the tooling and a
running frontend and backend, but no product features yet. Those come in later milestones.

## Stack

| Area     | Technology                                             |
| -------- | ------------------------------------------------------ |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4           |
| Backend  | NestJS 11, TypeScript                                  |
| Database | PostgreSQL via TypeORM 0.3 (`pg` driver)               |
| Tooling  | npm workspaces, ESLint 10, Prettier 3                  |
| Tests    | Vitest + Testing Library (web), Jest + Supertest (api) |
| Runtime  | Node.js 22 (>= 22.13)                                  |

## Layout

```
apps/
  api/        NestJS backend. Every route is under /api; GET /api/health
  web/        React + Vite frontend. Shows the Phlexcity name
scripts/
  local-db.mjs  starts and stops a PostgreSQL cluster for this project only (no Docker)
```

## Requirements

- **Node.js 22.13 or later** (22.x) and npm 10 or later. `.nvmrc` pins the major version.
- **PostgreSQL**, any supported version (14+), installed locally. The server does **not** have to be
  running for the apps to start. The health check reports `"database": "down"` until it is.
- No Docker, Redis or other services. Nothing is fetched from the internet at runtime.

## Install

```bash
npm install          # or `npm ci` to install exactly what the lockfile lists
```

npm installs every dependency from the registry or mirror you have configured. No package downloads
binaries from anywhere else. Vite (esbuild, Rollup, Lightning CSS) and Tailwind CSS 4 (oxide) use
native code. That code ships as prebuilt **npm optional dependencies** (such as
`@rollup/rollup-linux-x64-gnu`), so the mirror must serve them. Nothing is compiled from source. If
you install with `--omit=optional` or `--no-optional`, the build breaks.

## Configuration

Copy the examples when you need values other than the defaults. Both apps also run without a `.env`
file.

`.env` files are git-ignored and only the `.env.example` files are committed. Keep secrets such as
`DB_PASSWORD` in `.env` only, never in source or example files.

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

| Variable                  | App | Default                 | Purpose                                                  |
| ------------------------- | --- | ----------------------- | -------------------------------------------------------- |
| `PORT`                    | api | `3000`                  | HTTP port                                                |
| `CORS_ORIGIN`             | api | `http://localhost:5173` | Allowed browser origin(s), comma-separated               |
| `DB_HOST` / `DB_PORT`     | api | `localhost` / `5432`    | PostgreSQL address                                       |
| `DB_USER` / `DB_PASSWORD` | api | `phlexcity` / _(none)_  | PostgreSQL credentials. Set the password only in `.env`  |
| `DB_NAME`                 | api | `phlexcity`             | Database name                                            |
| `DB_LOGGING`              | api | `false`                 | Log SQL statements                                       |
| `VITE_API_PROXY_TARGET`   | web | `http://localhost:3000` | Where the Vite dev server forwards `/api` requests       |
| `VITE_API_BASE_URL`       | web | _(empty)_               | API origin for the browser. Leave empty to use the proxy |

## Local database

PostgreSQL is installed but not running by default. The helper script creates a cluster inside the
project in `.pgdata/` (git-ignored). It runs as your own user, needs no root or `sudo`, and reads its
connection settings from `apps/api/.env`, or from `.env.example` when there is no `.env`.

```bash
npm run db:init      # first time: initdb + start + create role and database "phlexcity"
npm run db:start     # later sessions
npm run db:status
npm run db:stop
```

The script looks for `pg_ctl` on `PATH`, in `/usr/lib/postgresql/<version>/bin` (Debian/Ubuntu) and
in a few other common places. If it isn't found, point the script at the right directory:

```bash
PG_BIN=/usr/lib/postgresql/16/bin npm run db:init
```

If port 5432 is already taken, for example by a system PostgreSQL, choose another port. Set
`DB_PORT=5433` in `apps/api/.env` and then run `npm run db:init`.

**Using an existing PostgreSQL server instead:** create a role and a database, then put the
credentials in `apps/api/.env`.

```sql
CREATE ROLE phlexcity LOGIN PASSWORD '<choose-a-password>';
CREATE DATABASE phlexcity OWNER phlexcity;
```

The cluster created by `db:init` uses `trust` authentication. It only listens on `localhost` and is
meant for development only.

TypeORM is configured with `synchronize: false` and has no entities or migrations, so it never
creates tables. Entities and migrations arrive in later milestones.

## Develop

```bash
npm run dev
```

- Web: http://localhost:5173. The dev server forwards `/api/*` requests to the API.
- API: http://localhost:3000/api/health

```json
{ "status": "ok", "service": "phlexcity-api", "database": "up", "timestamp": "..." }
```

The API keeps running when PostgreSQL is down. It retries the connection whenever the health
endpoint is called. The page calls the health endpoint when it loads and records the result on
`<main data-api-status="ok|error">` without displaying it.

Run one app on its own with `npm run dev:api` or `npm run dev:web`.

## Commands (run from the repository root)

| Command             | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Start the API and the web app in watch mode             |
| `npm run build`     | Production build: `apps/api/dist` and `apps/web/dist`   |
| `npm start`         | Run the built API (`node apps/api/dist/main.js`)        |
| `npm test`          | Smoke tests for both apps (no database needed)          |
| `npm run lint`      | ESLint                                                  |
| `npm run typecheck` | TypeScript, no output files                             |
| `npm run format`    | Format files with Prettier (`format:check` only checks) |
| `npm run check`     | format:check, lint, typecheck, test and build in one go |

## Tests

- `apps/web/src/App.test.tsx` checks that the name renders and that the health endpoint is called.
  It also covers the backend-unreachable case. Runs in jsdom, no browser required.
- `apps/api/src/health/health.controller.spec.ts` is a unit test of the health controller.
- `apps/api/test/health.e2e-spec.ts` starts the whole NestJS app and calls `GET /api/health`. It
  also checks the CORS header. It passes whether PostgreSQL is running or not.

## Environment notes

- The repository was checked with Node 22.24.0 and npm 10 on macOS, against PostgreSQL 18 running
  on a separate port. Everything it depends on runs on Linux x64, and the lockfile includes the
  Linux prebuilt packages.
- Jest has `watchman: false` set, so it never calls a system `watchman` binary that might be missing
  or broken.
- No GPU, sound, Playwright browsers or internet access are needed to install, build, test or run
  the project.

## License

[MIT](LICENSE)
