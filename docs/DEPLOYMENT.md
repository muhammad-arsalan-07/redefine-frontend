# Frontend deployment

This repository contains only the Next.js frontend. The backend is deployed
separately as an HTTP API under `/api/v1`. No database, SQL credential, JWT
secret or backend source is needed to deploy this app.

## 1. Host requirements

- Node.js 26 runtime (`.nvmrc`; `engines.node >= 26.0.0`) and npm.
- Ability to run a Next.js production server (`npm run start`) or an equivalent
  Next.js 16 adapter.
- **Proxy support for `/api/v1/*`** to the backend origin. The backend sets
  httpOnly `SameSite=Lax` session cookies; keeping the API on the same site as
  the pages is part of the design. Do not switch the browser to a cross-origin
  backend URL.
- HTTPS on the public origin.

## 2. Environment

Set exactly the variables in `.env.production.example`:

| Variable | Meaning |
|---|---|
| `BACKEND_INTERNAL_URL` | Server-side backend origin for rewrites and public program fetches; never exposed to the browser |
| `NEXT_PUBLIC_SITE_URL` | Canonical public origin used in metadata, `robots.txt` and `sitemap.xml`; inlined at build time |
| `NEXT_PUBLIC_SHOW_PLACEHOLDERS` | Must be `false` in production |

Build-time and runtime values should match the final origin; `NEXT_PUBLIC_*`
values are frozen into the client bundle during `next build`.

## 3. Build and deploy

```bash
npm ci
npm run build
npm run start
```

Host-specific process management, reverse proxy configuration and health checks
are outside this repository. Configure the proxy so requests to
`https://<site-origin>/api/v1/*` reach `${BACKEND_INTERNAL_URL}/api/v1/*` without
changing the browser URL or stripping cookies.

## 4. Verify

Run the HTTP smoke check against the deployed origin:

```bash
npm run smoke -- https://your-site-origin.example
```

It checks `/`, `/about`, `/programs`, `/contact`, `robots.txt`, `sitemap.xml`,
`/api/v1/health`, the `noindex` header on `/admin/login`, the 401 response for
unauthenticated admin stats, and that `robots.txt` does not mention `/admin`.

Also confirm manually:

1. Public program pages and the calendar card show real backend data.
2. Admin and institute login work through the same-origin proxy.
3. Session cookies are `HttpOnly`, `Secure`, `SameSite=Lax`.
4. `/admin/*` and `/institute/*` send `X-Robots-Tag: noindex, nofollow`.
5. `NEXT_PUBLIC_SHOW_PLACEHOLDERS=false` and no placeholder badge is visible.
6. `sitemap.xml` and `robots.txt` use the canonical public origin.

## 5. Rollback

Redeploy the previous known-good frontend build and matching environment values.
Data and backend changes belong to the backend repository's rollback procedure;
this frontend holds no persistent application data.

## 6. Launch gate

- Node 26 runtime confirmed on the host.
- `/api/v1/*` proxy verified from the public origin to the backend.
- `NEXT_PUBLIC_SITE_URL` and `BACKEND_INTERNAL_URL` set correctly.
- `NEXT_PUBLIC_SHOW_PLACEHOLDERS=false`.
- HTTPS enforced and canonical origin configured.
- `npm run build` and `npm run smoke -- <BASE_URL>` pass.
- `npm run check:content` reviewed; the approved trainer photo remains a content
  dependency unless resolved separately.
