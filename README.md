# Phlexcity

Phlexcity is planned as a shared 2D multiplayer social world. People will enter virtual rooms,
meet as avatars, furnish spaces together and find the communities that form around events.

**This repository is the application foundation.** It contains a branded, responsive React app
shell and a structured NestJS API backed by PostgreSQL. The multiplayer engine and the product
features are **not built yet**; they arrive in later milestones. The sections below separate what
exists from what is planned.

## Contents

- [What exists today](#what-exists-today)
- [What is planned](#what-is-planned)
- [How the multiplayer engine will fit in](#how-the-multiplayer-engine-will-fit-in)
- [Stack](#stack) · [Repository layout](#repository-layout) · [Requirements](#requirements)
- [Install](#install) · [Configuration](#configuration) · [Local database](#local-database) ·
  [Migrations](#migrations) · [Develop](#develop)
- [Backend conventions](#backend-conventions) · [Frontend conventions](#frontend-conventions)
- [Commands](#commands) · [Tests](#tests) · [Environment notes](#environment-notes)

## What exists today

**Frontend (`apps/web`)**

- A dark-theme application shell with Phlexcity branding: a logo mark, a wordmark and local
  Inter and Space Grotesk variable fonts.
- A sidebar on large screens and a slide-in navigation drawer on small screens, plus a sticky
  header and a skip link. After each navigation, focus moves to the page content.
- Routes for Home, Explore, Hangout, Events, Messages and Profile. Each page is a placeholder,
  apart from a status card on Home. There is also a 404 page and an error page for routes that
  fail.
- Design tokens for colour, type, radius, shadow and motion, plus reusable components: Button,
  IconButton, Card, Badge, Modal, Drawer, Input, Avatar, EmptyState, LoadingState, Spinner,
  Skeleton and ErrorState.
- One API client used for every backend call, with typed errors, timeouts and cancellation.
  Frontend configuration is validated when the app loads.
- A **System status** card on Home that calls the API's liveness and readiness checks. It shows
  how the client and the loading and error states work together.
- Every asset is local: no CDN fonts, scripts or images.

**Backend (`apps/api`)**

- A modular NestJS structure: `config`, `logging`, `common` (errors and validation), `database`
  and `health`.
- Environment variables are validated at startup. A bad value stops the API with a readable list
  of problems.
- PostgreSQL is accessed through TypeORM, with migration tooling (create, generate, run, revert,
  show) and `synchronize` permanently off.
- Every error, including 404s, validation failures and unexpected exceptions, returns the same
  JSON shape. Internal details never reach clients.
- Global request validation for DTOs uses class-validator: unknown fields are rejected and each
  error names the field.
- Structured JSON logging uses pino. Every request carries an id, which appears in the response
  header, every log line and every error body. Development logs are formatted for reading.
- Health endpoints: liveness (`GET /api/health`, unchanged) and a new readiness check
  (`GET /api/health/ready`) that covers the database and pending migrations.

**Tooling**

- npm workspaces, TypeScript, ESLint and Prettier.
- Jest unit and e2e tests (API) and Vitest component tests with axe accessibility checks (web).
- Opt-in Playwright browser tests that use the Chrome already installed on the machine.
- A helper that runs a PostgreSQL database inside the project folder, without Docker.

There are **no** business entities, database tables (apart from TypeORM's own migrations table
once you run migrations), accounts, rooms or real-time features.

## What is planned

Reserved for later milestones and intentionally absent from this codebase:

| Area                   | Planned work                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------ |
| Multiplayer engine     | Authoritative tick server and simulation, spatial grids and interest management      |
| State sync             | WebSocket transport, delta snapshots, state synchronisation                          |
| World scaling          | Dynamic zone splitting and merging, entity handoff between zones                     |
| World client           | Canvas-based world rendering, avatar movement, collision detection                   |
| Collaborative building | Furniture placement and editing, conflict resolution, undo, consistency algorithms   |
| Persistence            | Rooms, furniture and edit-log storage                                                |
| Events and communities | Event listings, ticketing, rooms created when events trigger them, event communities |
| People                 | Authentication, accounts, profiles, direct and group messaging                       |
| Load and quality       | Simulated bots and multiplayer load testing                                          |

## How the multiplayer engine will fit in

This section describes the **intended** architecture, so that today's structure makes sense. None
of it is implemented yet.

```
 Browser (apps/web)                               Server (apps/api, NestJS)                 PostgreSQL
┌──────────────────────────────┐   HTTP /api/*   ┌───────────────────────────────────────┐
│ Pages, design system         │ ──────────────► │ REST feature modules (rooms, events,  │ ──► TypeORM entities
│ lib/api client (REST)        │                 │ accounts) + existing config, logging, │     + migrations
│                              │                 │ validation, error filter, health      │
│ features/world (planned)     │  WebSocket      │ realtime gateway module (planned)     │
│  canvas renderer, input,     │ ◄────────────►  │   sessions, auth, fan-out             │
│  client prediction           │  (planned)      │            │                          │
└──────────────────────────────┘                 │            ▼                          │
          ▲ shared message types                 │ engine (planned, framework-agnostic)  │
          └──── packages/protocol (planned) ─────│  tick loop, spatial grid, interest    │
                                                 │  mgmt, zones/handoff, edit log        │
                                                 └───────────────────────────────────────┘
```

**Backend integration**

- **Engine as a plain library.** The simulation (tick loop, spatial grid, interest management,
  zone splitting and handoff, furniture edit log and conflict resolution) will live in a new
  workspace package, such as `packages/engine`, with no NestJS dependency. That keeps it
  deterministic and testable without a server. It can run in Node worker threads, or as separate
  processes, as zones need more capacity. The same headless engine will drive bot simulations
  and load tests.
- **NestJS as the host.** A `realtime` module in `apps/api/src/modules/` will own the WebSocket
  gateway, sessions and authentication, and will connect sockets to engine zones. REST feature
  modules (rooms, events, accounts) will sit next to it and reuse today's infrastructure: typed
  config (`AppConfigService`), structured logging with request ids, DTO validation and the shared
  error format.
- **Persistence.** Room, furniture and edit-log entities will be added as `*.entity.ts` files,
  which the existing data source already picks up. Schema changes will ship as migrations. The
  engine will keep live state in memory and save snapshots and edit logs through repositories.
- **Operations.** The readiness endpoint is where checks for the engine and gateway will be added,
  so a load balancer only routes players to an instance that is ready.

**Frontend integration**

- **Mount point.** The Hangout route (`apps/web/src/pages/HangoutPage.tsx`) currently shows a
  placeholder. A future `features/world/` module will replace it with the canvas renderer, input
  handling and client-side prediction, applying snapshots and deltas received over the socket.
- **Shared protocol.** A `packages/protocol` workspace will hold message and snapshot types that
  both apps use, so client and server stay in step at compile time.
- **Existing pieces reused.** Room lists, event pages and profiles will use the existing
  `lib/api` client. World overlays such as chat, the furniture palette and room settings will be
  built from the design-system components (Modal, Drawer, Card, Button, and so on).

## Stack

| Area     | Technology                                                                    |
| -------- | ----------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, lucide icons    |
| Backend  | NestJS 11, TypeScript, class-validator, nestjs-pino                           |
| Database | PostgreSQL via TypeORM 0.3 (`pg` driver), migrations via the TypeORM CLI      |
| Tooling  | npm workspaces, ESLint 10, Prettier 3                                         |
| Tests    | Jest + Supertest (API), Vitest + Testing Library + axe-core (web), Playwright |
| Runtime  | Node.js 22 (>= 22.13)                                                         |

## Repository layout

```
apps/
  api/                          NestJS backend (all routes under /api)
    src/
      main.ts                   bootstrap (validates env before starting)
      setup-app.ts              request id, logger, prefix, CORS, shutdown hooks
      app.module.ts             root module: global validation pipe and error filter
      config/                   env validation (EnvironmentVariables) + typed AppConfigService
      logging/                  pino logging + request-id middleware
      common/errors/            ApiErrorResponse shape, error codes, AppException
      common/filters/           AllExceptionsFilter: every error has the same shape
      common/validation/        global ValidationPipe factory
      database/                 TypeORM options, CLI data source, DatabaseService, migrations/
      health/                   GET /api/health and GET /api/health/ready
    scripts/migration.mjs       migration CLI wrapper
    test/                       e2e tests + createTestApp helper
  web/                          React frontend
    src/
      app/                      router and route table
      layout/                   AppShell, Sidebar, Header, Page, navigation config
      components/ui/            design-system components
      components/brand/         logo
      pages/                    one file per route
      features/system-status/   API status card
      lib/api/                  API client, errors, endpoint helpers
      config/env.ts             validated frontend configuration
      hooks/                    useAsync, useDocumentTitle
      styles/index.css          Tailwind + design tokens
      test/                     test setup and helpers
    e2e/                        Playwright browser tests
scripts/local-db.mjs            project-local PostgreSQL helper (no Docker)
```

## Requirements

- **Node.js 22.13 or later** (22.x) and npm 10 or later. `.nvmrc` pins the major version.
- **PostgreSQL** 14 or later, installed locally. It does **not** have to be running for the apps
  to start: liveness stays up and readiness reports the database as down.
- Optional, only for `npm run test:e2e`: Google Chrome, or set `PLAYWRIGHT_CHROME_PATH`.
- No Docker, Redis or other services. Nothing is fetched from the internet at runtime, and the
  frontend loads no CDN resources.

## Install

```bash
npm install          # or `npm ci` to install exactly what the lockfile lists
```

Everything installs from the npm registry or mirror you have configured. No package downloads
binaries from anywhere else, and Playwright does **not** download browsers. Vite (esbuild, Rollup,
Lightning CSS) and Tailwind CSS 4 (oxide) contain native code, which ships as prebuilt **npm
optional dependencies** (for example `@rollup/rollup-linux-x64-gnu`), so the mirror must serve
them. Nothing is compiled from source. Installing with `--omit=optional` breaks the build.

## Configuration

Copy the examples when you need something other than the defaults. Both apps also run without a
`.env` file. `.env` files are git-ignored: keep secrets such as `DB_PASSWORD` there only.

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

**API (`apps/api/.env`)**, validated at startup:

| Variable                | Default                              | Purpose                                                        |
| ----------------------- | ------------------------------------ | -------------------------------------------------------------- |
| `NODE_ENV`              | `development`                        | `development`, `production` or `test`                          |
| `PORT`                  | `3000`                               | HTTP port                                                      |
| `CORS_ORIGIN`           | `http://localhost:5173`              | Allowed browser origin(s), comma-separated                     |
| `LOG_LEVEL`             | `info`                               | `fatal`, `error`, `warn`, `info`, `debug`, `trace` or `silent` |
| `LOG_FORMAT`            | `pretty` (dev) / `json` (production) | `pretty` for reading, `json` for log collectors                |
| `DB_HOST` / `DB_PORT`   | `localhost` / `5432`                 | PostgreSQL address                                             |
| `DB_USER` / `DB_NAME`   | `phlexcity` / `phlexcity`            | Role and database                                              |
| `DB_PASSWORD`           | _(none)_                             | Only needed if the server asks for one; set it in `.env` only  |
| `DB_SSL`                | `false`                              | Use TLS to PostgreSQL                                          |
| `DB_LOGGING`            | `false`                              | Log SQL statements                                             |
| `DB_MIGRATIONS_RUN`     | `false`                              | Apply pending migrations automatically on connect              |
| `DB_CONNECT_TIMEOUT_MS` | `3000`                               | Connection timeout                                             |

**Web (`apps/web/.env`)**. Only `VITE_*` variables reach the browser, so never put secrets here:

| Variable                | Default                 | Purpose                                                   |
| ----------------------- | ----------------------- | --------------------------------------------------------- |
| `VITE_API_PROXY_TARGET` | `http://localhost:3000` | Where the dev and preview servers forward `/api` requests |
| `VITE_API_BASE_URL`     | _(empty)_               | API origin for the browser. Leave empty to use the proxy  |
| `VITE_API_TIMEOUT_MS`   | `10000`                 | Timeout for API requests                                  |

## Local database

PostgreSQL is installed but not running by default. The helper creates a database cluster inside
the project, in `.pgdata/` (git-ignored). It runs as your own user, needs no root or `sudo`, and
reads its connection settings from `apps/api/.env`, or from `.env.example` when there is no `.env`.

```bash
npm run db:init      # first time: initdb + start + create role and database "phlexcity"
npm run db:start     # later sessions
npm run db:status
npm run db:stop
```

The script looks for `pg_ctl` on `PATH`, in `/usr/lib/postgresql/<version>/bin` (Debian/Ubuntu)
and in a few other common places. If it isn't found, point it at the right directory:
`PG_BIN=/usr/lib/postgresql/16/bin npm run db:init`.

If port 5432 is already taken, for example by a system PostgreSQL, set `DB_PORT=5433` in
`apps/api/.env` before running `npm run db:init`.

The cluster uses `trust` authentication, listens only on `localhost` and is for development only.
To use an existing server instead, create a role and a database, then put the credentials in
`apps/api/.env`:

```sql
CREATE ROLE phlexcity LOGIN PASSWORD '<choose-a-password>';
CREATE DATABASE phlexcity OWNER phlexcity;
```

## Migrations

Schema changes go through migrations only (`synchronize` is always off). Migration files live in
`apps/api/src/database/migrations/`; there are none yet. The CLI reads the same `apps/api/.env`
as the API.

```bash
npm run db:migration:create -- AddRooms     # empty migration to fill in by hand
npm run db:migration:generate -- AddRooms   # diff *.entity.ts files against the database
npm run db:migrate                          # apply pending migrations
npm run db:migrate:revert                   # undo the last migration
npm run db:migrate:status                   # list applied [X] and pending [ ] migrations
```

While any migration is pending, `GET /api/health/ready` returns 503 and lists it. Applied
migrations are recorded in the `typeorm_migrations` table.

## Develop

```bash
npm run db:start     # optional: the apps also start without a database
npm run dev
```

- Web: http://localhost:5173. The dev server forwards `/api/*` requests to the API.
- API: http://localhost:3000/api/health and http://localhost:3000/api/health/ready

Run one app on its own with `npm run dev:api` or `npm run dev:web`.

## Backend conventions

**Health**

| Endpoint                | Purpose   | Response                                                                                  |
| ----------------------- | --------- | ----------------------------------------------------------------------------------------- |
| `GET /api/health`       | Liveness  | Always `200`: `{ status: "ok", service, database: "up" \| "down", timestamp }`            |
| `GET /api/health/ready` | Readiness | `200` when PostgreSQL answers and no migration is pending, otherwise `503`, with `checks` |

```json
{
  "status": "ready",
  "service": "phlexcity-api",
  "checks": {
    "database": { "status": "up", "latencyMs": 1 },
    "migrations": { "status": "up", "pending": [] }
  },
  "timestamp": "2026-12-16T21:00:24.136Z"
}
```

The API starts even when PostgreSQL is down. It connects in the background and tries again on
each health request. In production, the database error text in readiness responses is replaced
with `"unavailable"`.

**Errors.** Every non-2xx response, apart from readiness, has this shape:

```json
{
  "statusCode": 400,
  "code": "VALIDATION_FAILED",
  "error": "Bad Request",
  "message": "Request validation failed",
  "details": [
    { "field": "address.city", "messages": ["city must be longer than or equal to 2 characters"] }
  ],
  "path": "/api/example",
  "timestamp": "2026-12-16T21:00:00.000Z",
  "requestId": "3f0c…"
}
```

Clients should branch on `code` (see `common/errors/api-error.ts`). Unexpected errors become a
generic `500 INTERNAL_ERROR`; the real error is logged on the server with the request id. Feature
code can throw `AppException` to choose a specific code.

**Validation.** Annotate DTOs with class-validator decorators and they are checked automatically.
Unknown properties are rejected, payloads are converted into DTO instances, and nested fields are
reported with their dotted paths.

**Logging and request ids.** Inject Nest's `Logger` as usual; output goes through pino. Each
request reuses a well-formed `X-Request-Id` header or gets a generated UUID. The id is echoed in the
response header, attached to every log line and included in error bodies. Authorization and cookie
headers are redacted, and health probes are left out of the access log.

## Frontend conventions

- **Design tokens** live in `src/styles/index.css` (`@theme`) and become Tailwind utilities:
  `ink-*` neutrals, `brand-*` violet, `flare-*` pink, `glow-*` cyan, `success`, `warning` and
  `danger`, plus `font-display`, `rounded-card`, `shadow-glow` and `shadow-card`.
- **Components** are imported from `components/ui`. Use `buttonClasses()` to style a router
  `Link` as a button. Modal and Drawer are built on the native `<dialog>` element, which gives
  focus trapping, Escape to close and focus restoration.
- **Pages** wrap their content in `<Page title=…>`, which sets the document title and renders the
  page's single `h1`. Navigation items are listed in `layout/navigation.ts`.
- **API calls** go through `lib/api` (`api.get/post/…`, or the endpoint helpers such as
  `healthApi`). Failures are `ApiError`s with `status`, `code`, `details`, `requestId` and
  `isRetryable`. `useAsync` provides loading, success and error state with cancellation.
- **Accessibility**: labelled controls, a skip link, landmarks, `aria-current` on navigation,
  focus moved to the page on navigation, visible focus rings, respect for reduced motion, and colour
  contrast that meets WCAG AA (checked in the browser tests).

## Commands

Run from the repository root:

| Command                                                   | What it does                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                                             | Start the API and the web app in watch mode                   |
| `npm run build`                                           | Production build: `apps/api/dist` and `apps/web/dist`         |
| `npm start`                                               | Run the built API                                             |
| `npm test`                                                | Unit, component and e2e API tests (no database or browser)    |
| `npm run test:e2e`                                        | Playwright browser tests (build + preview, uses local Chrome) |
| `npm run lint`                                            | ESLint                                                        |
| `npm run typecheck`                                       | TypeScript, no output files                                   |
| `npm run format`                                          | Format with Prettier (`format:check` only checks)             |
| `npm run check`                                           | format:check, lint, typecheck, test and build                 |
| `npm run db:init` / `db:start` / `db:stop` / `db:status`  | Project-local PostgreSQL                                      |
| `npm run db:migrate` (and the other `db:migrat*` scripts) | Migrations, see above                                         |

## Tests

| Suite                        | Location                       | Covers                                                                                                              |
| ---------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| API unit (Jest)              | `apps/api/src/**/*.spec.ts`    | Env validation, DatabaseService readiness and pending migrations, health controller                                 |
| API e2e (Jest + Supertest)   | `apps/api/test/*.e2e-spec.ts`  | Health, readiness 200/503, CORS, request ids, 404/validation/malformed JSON/500 error shapes                        |
| Web (Vitest + jsdom + axe)   | `apps/web/src/**/*.test.ts(x)` | Every route renders with an accessible structure, navigation and drawer, components, API client, env, status card   |
| Browser (Playwright, opt-in) | `apps/web/e2e/`                | Desktop and 390px mobile: all pages, no horizontal overflow, axe including colour contrast, navigation, modal focus |

`npm test` needs neither PostgreSQL nor a browser. The API e2e tests run the real application
module; readiness cases replace the database service with a stub. `npm run test:e2e` builds the
web app, serves it with `vite preview` and answers API calls inside the browser, so the API need
not be running.

To use your own Chrome binary, run `PLAYWRIGHT_CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.

## Environment notes

- Checked with Node 22.24.0 and npm 10.9 on macOS, against PostgreSQL 18 on a separate port, and
  with Playwright 1.66 driving the installed Google Chrome. All dependencies run on Linux x64, and
  the lockfile includes the Linux prebuilt packages.
- Jest has `watchman: false` set, so it never calls a system `watchman` binary that might be
  missing or broken.
- No GPU, sound or internet access is needed to install, build, test or run the project.

## License

[MIT](LICENSE)
