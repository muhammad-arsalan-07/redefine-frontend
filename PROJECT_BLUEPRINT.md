# PROJECT_BLUEPRINT.md — frontend edition

> **Brand:** RE-DEFINE · **Tagline:** Performance Through Reinvention
> **Repository scope:** this repository contains only the Next.js frontend. The backend
> is a separate HTTP service under `/api/v1`; no backend source, database schema or
> secret is part of this repository.
> **Baseline:** imported from the project-level blueprint at
> `split/s0-audit` @ `5e45da549b912a4f76ae40385488aae2b44f69dd`. Historical backend and
> phase-prompt sections are intentionally omitted here; see
> `docs/IMPORT_PROVENANCE.md` for provenance and `docs/DECISIONS.md` for the historical
> record.

---

## 1. Overview and business requirements

RE-DEFINE is the corporate training and consulting website for Mehnaz Majeed, an
organizational growth catalyst and Learning & Development (L&D) strategist in
Karachi, Pakistan. The site presents corporate training, leadership development,
organizational development, professional coaching and digital-transformation /
change consulting to corporate clients, professionals and institutions.

### 1.1 Goals

- Present a credible, fast public site rooted in approved business facts.
- Offer a searchable, backend-backed program catalogue and a 2026 OEP calendar
  download.
- Capture contact, trainer and institute registration leads with client and server
  validation.
- Provide private, unlinked admin and institute panels for review and program
  management.
- Keep missing or unapproved business content visibly unresolved rather than
  inventing it.

### 1.2 Current scope

Public routes: `/`, `/about`, `/programs`, `/programs/[slug]`, `/calendar`,
`/contact`, `/register/trainer`, `/register/institute`, `/privacy-policy` and
`/terms`.

Private routes: `/admin/login`, the `/admin` panel (applications, messages,
categories, locations, programs and account), `/institute/login`, `/institute`,
`/institute/programs` and `/institute/account`.

Support routes: `robots.ts`, `sitemap.ts`, `not-found.tsx` and `error.tsx`.

`/register/business` is intentionally absent and returns 404; institute
registration uses `/register/institute`.

## 2. Frontend architecture

### 2.1 Framework and tooling

- Next.js 16 App Router with `src/` directory, TypeScript strict mode and the
  `@/*` alias.
- Tailwind CSS 4 with Turbopack, Cache Components and Partial Prefetching enabled
  in `next.config.ts`.
- React 19, SWR for client data, react-hook-form + zod for forms, lucide-react for
  icons, Vitest + Testing Library for unit tests, Playwright for E2E.
- Node.js 26 declared in `.nvmrc` and `package.json` `engines`.

### 2.2 Directory responsibilities

| Path | Responsibility |
|---|---|
| `src/app/(public)` | Public pages and their metadata |
| `src/app/admin`, `src/app/institute` | Private shells and panel pages |
| `src/components` | Reusable UI by domain (`home`, `about`, `calendar`, `forms`, `admin`, `ui`, …) |
| `src/data` | Approved content strings and static references; components do not hardcode business copy |
| `src/lib/api` | `/api/v1` request helpers and response validation |
| `src/lib/calendar`, `src/lib/seo`, `src/lib/programs` | Domain utilities |
| `src/types` | Response and payload shapes expected from the API |
| `src/middleware.ts` | UX-only cookie-presence redirects |
| `src/config/site.ts` | Site identity and canonical URL |
| `e2e` | Smoke and regression Playwright suites |

### 2.3 API transport

`src/lib/api/client.ts` prefixes every browser request with `/api/v1` and sends
cookies. `next.config.ts` rewrites that path to
`${BACKEND_INTERNAL_URL}/api/v1/:path*` (default `http://localhost:4000`).
Server-rendered public program fetches call the backend origin directly because
rewrites are browser-facing; they fail soft so builds do not require a running
backend.

Session cookies are issued by the backend. The frontend never reads a JWT;
middleware only checks whether `rd_admin_token` or `rd_institute_token` is
present. Backend guards remain the authorization boundary.

## 3. Content rules

1. `docs/source/Website_Requirement.docx` is the source of truth for business
   facts. Missing details are listed in `docs/DECISIONS.md` and marked
   `TODO(CONTENT)` in the relevant `src/data` file.
2. Components render content from `src/data`; business text is not hardcoded in
   JSX except tiny UI labels.
3. Unapproved items use `isPlaceholder: true`. They render only when
   `NEXT_PUBLIC_SHOW_PLACEHOLDERS === 'true'`, normally with a visible badge.
   Production must set the flag to `false`.
4. An empty content section is hidden in production rather than showing an empty
   heading.
5. Files that represent real deliverables (hero video, hero poster, 2026 OEP
   calendar PDF, trainer photos) are checked on the server. Missing files degrade
   honestly: no fake video, disabled/PDF-pending calendar card, or a clearly
   marked placeholder portrait.

### 3.1 Current content notes

- **CR-01 homepage:** fixed order — hero, statistics bar, 2026 OEP calendar
  download, searchable program listing. The old slider/partners/testimonials
  sections are not part of the homepage.
- **About hero:** `AboutHero` is driven by `src/data/about.ts`. It shows a navy
  panel, gold eyebrow rule, the approved statement/lead, name and role. The photo
  is rendered only when it is not a placeholder; otherwise a neutral icon is used,
  with a badge in placeholder mode.
- **Calendar:** Home and `/calendar` share `calendarContent` /
  `resolveCalendarState`. `/calendar` is indexable and listed in the sitemap; its
  card shows the real PDF size when the file exists.
- **CR-03:** approved institutes can sign in, change a temporary password, and
  manage their programs. Admin review and publication control public visibility.
- **CR-04:** the public catalogue is backend-backed; categories, locations and
  program images are resolved from API data and no static program source is used
  at runtime.

## 4. Design system

- Palette: navy (`#07142a`–`#1b3a66`) and gold (`#fddc01`, `#f3c300`) are the
  brand identity. Gold is a fill with navy text, never text on white. Indigo,
  violet and lavender are supporting accents. Status colors are defined as
  `success`, `warn`, `danger` and `info`.
- Typography: heading font and sans body font are configured in `src/app/globals.css`
  and loaded by the root layout. Headings use the navy scale; body text uses the
  ink/muted neutrals.
- Layout primitives: `Container`, `Section`, buttons, cards and form fields live in
  `src/components/ui` and `src/components/forms`.
- Responsive behavior: mobile-first Tailwind utilities with explicit `sm`, `md`,
  `lg` and `xl` breakpoints; the about hero switches to a two-column grid at `lg`.
- Focus style: visible two-pixel indigo outline; interactive states are keyboard
  accessible.

## 5. SEO, performance and accessibility

- Per-page `metadata` uses `metadataBase` from `NEXT_PUBLIC_SITE_URL`. The homepage
  includes organization JSON-LD built by `src/lib/seo.ts`.
- `robots.ts` allows public crawling and points to `sitemap.xml`; it never mentions
  `/admin`. `sitemap.ts` lists static public routes plus public program slugs from
  the backend.
- `/admin/*` and `/institute/*` send `X-Robots-Tag: noindex, nofollow`; login pages
  remain reachable for authorized users.
- Images use `next/image` with explicit sizes; only `/images/**` and
  `/api/v1/**` local patterns are allowed. Next image formats are AVIF and WebP.
- The hero attaches its video only after first paint and only when a source
  exists, reduced motion is off and save-data is off; the poster is the LCP
  fallback.
- Public program fetches use Cache Components with ~60-second revalidation.
- Accessibility: skip link, semantic landmarks/headings, labelled form controls,
  visible focus, `aria-hidden` decorative media, and a pause control when the hero
  video is active.

## 6. API contract summary

All browser paths below are relative to `/api/v1`. Success envelopes carry
`{ success: true, data, meta? }`; errors carry
`{ success: false, statusCode, error, message, details?, path, timestamp }`.

| Area | Method / path | Frontend expectation |
|---|---|---|
| Public | `POST /contact-messages`, `/trainer-applications`, `/institute-applications` | `{ id, message }` receipt |
| Public | `GET /programs` | `PublicProgram[]`, validated by `isPublicProgram` |
| Public | `GET /programs/filter-options` | `{ categories, locations }` refs with string `id`, `name`, `slug` |
| Public | `GET /programs/:slug` | `PublicProgram` or `null` |
| Admin session | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password` | `{ admin }`, `{ loggedOut: true }`, `{ changed: true }` |
| Admin data | `GET/PATCH /admin/trainer-applications[/:id]`, `/admin/institute-applications[/:id]`, `/admin/contact-messages[/:id]` | List responses include pagination `meta`; detail responses are typed |
| Admin programs | `GET/POST/PATCH/DELETE /admin/programs[/:id]`, `PATCH /:id/review`, `PATCH /:id/publish`, `PUT/DELETE /:id/image` | `AdminProgram` or `{ id, deleted: true }` |
| Admin references | `GET/POST/PATCH/DELETE /admin/categories[/:id]`, `/admin/locations[/:id]` | `AdminCategory` / `AdminLocation` or delete receipt |
| Institute session | `POST /institute/auth/login`, `/auth/logout`, `/auth/change-password`, `GET /auth/me` | `{ institute }`, `{ loggedOut: true }`, `{ changed: true }` |
| Institute programs | `GET/POST/PATCH/DELETE /institute/programs[/:id]`, `PUT/DELETE /:id/image` | `InstituteProgram`, list `meta`, or delete receipt |
| Institute options | `GET /institute/program-options` | `{ categories, locations }` with string `id`, `name` |

Full client-by-client details, payload shapes and origin configuration are in
[`docs/BACKEND_API.md`](docs/BACKEND_API.md).

## 7. Verification baseline

| Command | Expected |
|---|---|
| `npm ci` | clean install |
| `npm run lint` | exit 0 with 2 known warnings |
| `npm run typecheck` | exit 0 |
| `npm run test` | 82 files / 461 tests |
| `npm run build` | exit 0, 34 static pages |
| `npm run check:content` | exits 1 until the missing approved trainer photo is supplied |
| `npm run test:e2e` | smoke suite; requires a running backend |
| `npm run test:regression` | 21 tests; requires the backend regression stack |

The frontend must install, build and test from a clean clone with the backend
unreachable. Runtime API-backed behavior still requires the backend.
