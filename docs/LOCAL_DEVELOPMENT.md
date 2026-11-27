# Local development — frontend only

This repository contains only the Next.js frontend. The backend is a separate
repository exposing `http://<backend-origin>/api/v1`; start it separately for any
page or test that needs live data. There is no database, Prisma setup or backend
script in this repository.

## Prerequisites

- Node.js 26 (`.nvmrc`; `engines.node >= 26.0.0`) and npm. On Windows, use
  `npm.cmd` if `npm.ps1` is blocked.
- A running backend HTTP API for admin/institute flows and public program data.
- Playwright browsers if running E2E suites.

## 1. Install and configure

```bash
npm ci
cp .env.example .env.local
```

Edit `.env.local`:

```dotenv
BACKEND_INTERNAL_URL=http://localhost:4000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SHOW_PLACEHOLDERS=false
```

`BACKEND_INTERNAL_URL` is used by the `/api/v1/:path*` rewrite in `next.config.ts`
and by `src/lib/api/public-programs.server.ts` for server-rendered program fetches.
It defaults to `http://localhost:4000`. It is server-side only and is never
exposed to the browser. The build succeeds while the backend is unreachable;
API-backed pages degrade to empty data.

## 2. Start the frontend

```bash
npm run dev
```

Open `http://localhost:3000`. Browser API calls go to the same-origin
`/api/v1/*` path and are proxied to the backend. Keep the backend running for
login, forms, catalogue and calendar data.

## 3. Verify

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run check:content
```

`check:content` currently exits 1 on the missing approved trainer photo and warns
about the missing hero video; record these as content items rather than a frontend
regression.

For a deployed or locally running full stack, use the HTTP smoke check:

```bash
npm run smoke -- http://localhost:3000
```

The smoke script checks public pages, `robots.txt`, `sitemap.xml`,
`/api/v1/health`, the noindex header on `/admin/login`, and that unauthenticated
admin stats return 401.

## 4. E2E suites

Smoke Playwright suite (needs a running backend):

```bash
npx playwright install
npm run test:e2e
```

Full CR-03/CR-04 regression suite (two terminals):

```bash
# Terminal 1 — backend repository; keep running
npm run regression:stack
# Copy the four E2E_* lines it prints.

# Terminal 2 — this repository
npx playwright install
npm run test:regression
```

This frontend config reads only `E2E_BACKEND_URL`, `E2E_FRONTEND_URL`,
`E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`. It builds and serves the production
frontend on port 3100, sets `BACKEND_INTERNAL_URL` from `E2E_BACKEND_URL`, and
does not touch any database. Stopping the backend stack drops its disposable
database. See [`REGRESSION_CHECKLIST.md`](REGRESSION_CHECKLIST.md) and
[`BACKEND_API.md`](BACKEND_API.md).

## Troubleshooting

- API-backed pages are empty: confirm the backend is running and
  `BACKEND_INTERNAL_URL` matches its origin.
- Login redirects loop: confirm the frontend proxies `/api/v1/*` and that the
  backend is configured to accept this frontend origin; the frontend only checks
  cookie presence.
- `next build` succeeds with an offline backend: expected; server fetches fail
  soft. Start the backend before runtime verification.
- Windows Playwright issues: install `chromium chromium-headless-shell winldd`
  explicitly with `npx playwright install`.
