# RE-DEFINE frontend

## Repository scope

**This repository contains only the frontend.** The backend is a separate repository
exposing an HTTP API under `/api/v1`; the two applications communicate over HTTP. No
backend source, secret, JWT value or database name lives here. See
[`docs/BACKEND_API.md`](docs/BACKEND_API.md) for the current HTTP contract.

## Overview

RE-DEFINE is the corporate training and consulting website for Mehnaz Majeed, an
organizational growth catalyst and Learning & Development strategist based in
Karachi, Pakistan. This app provides:

- public pages: home, about, programs and program detail, calendar, contact,
  trainer/institute registration, privacy policy and terms;
- a backend-backed public program catalogue and 2026 OEP calendar download;
- an unlinked admin panel for application, message, category, location and program
  review;
- an institute portal with account, forced password change and program management.

Tagline: **Performance Through Reinvention**.

## Tech stack

- Next.js 16.4.6 (App Router, Cache Components, Turbopack)
- React 19.3, TypeScript 5.9, Tailwind CSS 4.3
- SWR, react-hook-form, zod, lucide-react
- Vitest + Testing Library for unit tests; Playwright for E2E/regression
- Node.js 26 (`.nvmrc`; `engines.node` is `>=26.0.0`)

## Prerequisites

- Node.js 26 and npm (on Windows, use `npm.cmd` if `npm.ps1` is blocked)
- A running backend HTTP API for API-backed pages and E2E tests. The production
  frontend build succeeds even if the backend is unreachable.
- Playwright browsers only when running E2E suites

## Installation

```bash
npm ci
cp .env.example .env.local
```

`package.json` and `package-lock.json` are at this repository root; there is no
workspace or nested `frontend/` directory.

## Environment configuration

`.env.example` and `.env.production.example` list exactly the variables this app reads:

| Variable | Scope | Purpose |
|---|---|---|
| `BACKEND_INTERNAL_URL` | server only | Backend origin for the `/api/v1/*` rewrite and server-side program fetches; default `http://localhost:4000` |
| `NEXT_PUBLIC_SITE_URL` | client build | Canonical site URL used by metadata, `robots.txt` and `sitemap.ts`; default `http://localhost:3000` |
| `NEXT_PUBLIC_SHOW_PLACEHOLDERS` | client build | Show marked placeholder content only in development/design review; must be `false` in production |

The Playwright smoke config also reads `FRONTEND_URL` and `CI`; those optional values
are included in the examples. The regression-only `E2E_*` names are listed in
`.env.e2e.example`.

`BACKEND_INTERNAL_URL` is not exposed to the browser. The browser always calls the
same-origin `/api/v1/*` path. Server-rendered public program pages and the sitemap
fetch the backend origin directly because a rewrite path is not available to server
code. Fetch failures degrade to empty data, so `npm run build` succeeds while the
backend is offline.

The regression harness has its own committed placeholder file, `.env.e2e.example`.
It reads exactly `E2E_BACKEND_URL`, `E2E_FRONTEND_URL`, `E2E_ADMIN_EMAIL` and
`E2E_ADMIN_PASSWORD`, which are printed by the backend repository's
`npm run regression:stack`.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`. For API-backed pages, start the backend separately and
set `BACKEND_INTERNAL_URL` to its origin. Detailed steps are in
[`docs/LOCAL_DEVELOPMENT.md`](docs/LOCAL_DEVELOPMENT.md).

## Build and production start

```bash
npm run build
npm run start
```

The frontend host must be able to proxy `/api/v1/*` to the backend. This is what
keeps the backend-issued httpOnly cookies first-party under `SameSite=Lax`; do not
replace the rewrite with a cross-origin browser request.

## Test commands

| Command | Purpose |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest unit tests |
| `npm run build` | Production build |
| `npm run check:content` | Content/asset placeholder audit |
| `npm run test:e2e` | Smoke Playwright suite; requires a running backend |
| `npm run test:regression` | Full CR-03/CR-04 regression suite; requires the backend stack |
| `npm run smoke -- <BASE_URL>` | HTTP smoke check against a deployed site |

Baseline for this repository: 82 unit test files / 461 tests, 2 known lint warnings,
and a build with 34 static pages. `check:content` currently exits 1 because the
approved trainer photo is missing; that is a content item, not a build failure.

### Regression workflow (two terminals)

1. **Backend repository:** run `npm run regression:stack` and keep it running. Copy the
   four `E2E_*` lines it prints.
2. **This frontend repository:** export those exact values, install browsers once, then
   run the regression suite:

   ```bash
   npx playwright install
   npm run test:regression
   ```

The frontend config builds and serves the production app on port 3100, points
`BACKEND_INTERNAL_URL` at `E2E_BACKEND_URL`, and never starts or cleans a database.
Stopping the backend stack drops its disposable database.

## Backend API configuration

All browser API calls use `/api/v1` through `src/lib/api/client.ts`. Session cookies
are set by the backend; the frontend only checks cookie presence in middleware for
UX redirects and never reads a token. Envelopes, endpoint usage, cookies and local /
deployed origin setup are documented in [`docs/BACKEND_API.md`](docs/BACKEND_API.md).

## Deployment

1. Set the three environment variables in the frontend host.
2. Configure the host to proxy `/api/v1/*` to the backend origin and enforce HTTPS.
3. Run `npm ci && npm run build`; deploy the build output with `npm run start` or the
   host's Next.js adapter.
4. Verify with `npm run smoke -- https://your-site-origin.example`.

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the full checklist.

## Documentation

- [`PROJECT_BLUEPRINT.md`](PROJECT_BLUEPRINT.md) — frontend design/spec edition
- [`docs/BACKEND_API.md`](docs/BACKEND_API.md) — HTTP contract consumed by this app
- [`docs/LOCAL_DEVELOPMENT.md`](docs/LOCAL_DEVELOPMENT.md) — local setup
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — frontend deployment
- [`docs/REGRESSION_CHECKLIST.md`](docs/REGRESSION_CHECKLIST.md) — regression coverage
- [`docs/IMPORT_PROVENANCE.md`](docs/IMPORT_PROVENANCE.md) — historical monorepo import paths
