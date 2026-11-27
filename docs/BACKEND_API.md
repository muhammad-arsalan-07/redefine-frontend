# Backend API consumed by this frontend

This document is generated from the current frontend source. The backend is a
separate HTTP service; this repository contains no backend code or secret.

## Base path and transport

- `src/lib/api/client.ts` defines `API_BASE_URL = '/api/v1'`.
- Every browser call goes through `api.get/post/patch/put/delete` with
  `credentials: 'include'`, `Accept: application/json` and automatic JSON or
  `FormData` body handling.
- `next.config.ts` rewrites `/api/v1/:path*` to
  `${BACKEND_INTERNAL_URL}/api/v1/:path*`. `BACKEND_INTERNAL_URL` defaults to
  `http://localhost:4000` and is server-side only.
- `src/lib/api/public-programs.server.ts` uses the same origin directly for
  server-rendered public program fetches because server code cannot use the
  browser rewrite path:
  - `GET {origin}/api/v1/programs`
  - `GET {origin}/api/v1/programs/:slug`
  It unwraps `{ success, data }`, validates each item with `isPublicProgram`, and
  returns `[]`/`null` on network or parse failure. This is why `npm run build`
  succeeds while the backend is unreachable.

## Response envelopes

Success responses are expected as:

```json
{ "success": true, "data": <value>, "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }
```

`meta` is present on paginated list endpoints. `apiRequest` unwraps `data`;
`getWithMeta` returns `{ data, meta }`. Admin and institute list helpers require
`meta` and throw when it is missing. A `204` response yields `undefined`.

Error responses are expected as:

```json
{
  "success": false,
  "statusCode": 422,
  "error": "Unprocessable Entity",
  "message": "Validation failed",
  "details": [{ "field": "email", "messages": ["Invalid email"] }],
  "path": "/api/v1/..."
}
```

`src/lib/api/errors.ts` converts this to `ApiError` with `status`, `code`
(`error`), and `details`. `fieldErrors` maps the first message per field for form
display. Network failures become `ApiError` with status `0` and code
`NETWORK_ERROR`.

## Cookies and sessions

- The backend issues `rd_admin_token` and `rd_institute_token` as httpOnly cookies.
  The frontend never reads, generates or stores a JWT.
- `apiRequest` sends cookies with `credentials: 'include'`.
- `src/middleware.ts` only checks `request.cookies.has(...)` and redirects missing
  admin/institute sessions to their login pages. It does not verify signatures or
  account status; the backend guards are authoritative.
- The rewrite keeps API calls same-origin. That is required because the session
  cookies are `SameSite=Lax`; a cross-origin frontend/backend split would not send
  them reliably.

## Endpoint usage by module

### `src/lib/api/public.ts`

| Method and path | Expected `data` |
|---|---|
| `POST /contact-messages` | `SubmissionReceipt { id: string; message: string }` |
| `POST /trainer-applications` | `SubmissionReceipt` |
| `POST /institute-applications` | `SubmissionReceipt` |
| `GET /programs` | `PublicProgram[]`; invalid items are filtered out client-side |
| `GET /programs/filter-options` | `{ categories: PublicProgramRef[]; locations: PublicProgramRef[] }` |
| `GET /programs/:slug` | `PublicProgram` or `null` on API failure |

`PublicProgram` requires string `id`, `slug`, `title`, `description`,
`shortDescription`, valid `category`/`location` refs (`id`, `name`, `slug`), and
`imageUrl: string | null`. Optional fields are `startDate`, `startTime`, `currency`
(strings) and `totalSeats`, `totalDays`, `price` (finite numbers).

### `src/lib/api/public-programs.server.ts`

| Direct backend path | Use |
|---|---|
| `GET /api/v1/programs` | Server-rendered catalogue, home listing and `fetchPublicProgramSlugs()` for `sitemap.ts` |
| `GET /api/v1/programs/:slug` | Program detail metadata and pre-rendered detail data |

Both use `BACKEND_INTERNAL_URL`, unwrap the success envelope, and fail soft.

### `src/lib/api/admin.ts`

| Method and path | Expected `data` |
|---|---|
| `POST /auth/login` | `LoginResponse { admin: AdminUser }` |
| `POST /auth/logout` | `{ loggedOut: true }` |
| `GET /auth/me` | `{ admin: AdminUser }` |
| `POST /auth/change-password` | `{ changed: true }` |
| `GET /admin/dashboard/stats` | `DashboardStats` (application/message/program counts plus three recent lists) |
| `GET /admin/trainer-applications` | `TrainerApplicationListItem[]` + pagination `meta` |
| `GET /admin/trainer-applications/:id` | `TrainerApplicationDetail` |
| `PATCH /admin/trainer-applications/:id` | `TrainerApplicationDetail` |
| `GET /admin/institute-applications` | `InstituteApplicationListItem[]` + `meta` |
| `GET /admin/institute-applications/:id` | `InstituteApplicationDetail` |
| `PATCH /admin/institute-applications/:id` | `InstituteApplicationDetail` |
| `PATCH /admin/institute-applications/:id/account` | `InstituteApplicationDetail` |
| `POST /admin/institute-applications/:id/temporary-password` | `{ temporaryPassword: string }` |
| `GET /admin/contact-messages` | `ContactMessageListItem[]` + `meta` |
| `GET /admin/contact-messages/:id` | `ContactMessageDetail` |
| `PATCH /admin/contact-messages/:id` | `ContactMessageDetail` |
| `GET /admin/programs` | `AdminProgram[]` + `meta` |
| `GET /admin/programs/:id` | `AdminProgram` |
| `POST /admin/programs` | `AdminProgram` |
| `PATCH /admin/programs/:id` | `AdminProgram` |
| `PATCH /admin/programs/:id/review` | `AdminProgram` |
| `PATCH /admin/programs/:id/publish` | `AdminProgram` |
| `DELETE /admin/programs/:id` | `{ id: string; deleted: true }` |
| `PUT /admin/programs/:id/image` | `AdminProgram` (`FormData` with `image`) |
| `DELETE /admin/programs/:id/image` | `AdminProgram` |
| `GET /admin/categories` | `AdminCategory[]` |
| `POST /admin/categories` | `AdminCategory` |
| `PATCH /admin/categories/:id` | `AdminCategory` |
| `DELETE /admin/categories/:id` | `{ id: string; deleted: true }` |
| `GET /admin/locations` | `AdminLocation[]` |
| `POST /admin/locations` | `AdminLocation` |
| `PATCH /admin/locations/:id` | `AdminLocation` |
| `DELETE /admin/locations/:id` | `{ id: string; deleted: true }` |

IDs are strings at the HTTP boundary and are URL-encoded by the helpers.

### `src/lib/api/institute.ts`

| Method and path | Expected `data` |
|---|---|
| `POST /institute/auth/login` | `InstituteLoginResponse { institute: InstituteUser }` |
| `POST /institute/auth/logout` | `{ loggedOut: true }` |
| `GET /institute/auth/me` | `InstituteSessionResponse` (same shape as login) |
| `POST /institute/auth/change-password` | `{ changed: true }` |
| `GET /institute/programs` | `InstituteProgram[]` + pagination `meta` |
| `GET /institute/programs/:id` | `InstituteProgram` |
| `POST /institute/programs` | `InstituteProgram` |
| `PATCH /institute/programs/:id` | `InstituteProgram` |
| `DELETE /institute/programs/:id` | `{ id: string; deleted: true }` |
| `PUT /institute/programs/:id/image` | `InstituteProgram` (`FormData` with `image`) |
| `DELETE /institute/programs/:id/image` | `InstituteProgram` |
| `GET /institute/program-options` | `{ categories: ProgramReference[]; locations: ProgramReference[] }` |

`InstituteProgram` includes string IDs and review/publication fields
(`status`, `isPublished`, optional `reviewNote`, `reviewedAt`, `reviewedBy`),
`imageUrl: string | null`, and the nine editable payload fields:
`title`, `categoryId`, `description`, `startDate`, `startTime`, `locationId`,
`totalSeats`, `totalDays`, `price`.

## Pointing this frontend at a backend

### Local

```bash
# .env.local in this repository
BACKEND_INTERNAL_URL=http://localhost:4000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SHOW_PLACEHOLDERS=false
```

Start the backend separately. Browser requests still go to
`http://localhost:3000/api/v1/*`, which the rewrite forwards to port 4000.

### Deployed

Set `BACKEND_INTERNAL_URL` to the backend's internal or public HTTPS origin and
`NEXT_PUBLIC_SITE_URL` to the frontend's canonical origin. Configure the frontend
host to proxy `/api/v1/*` to the backend. Keep both origins under the same
top-level browsing context so the backend's `SameSite=Lax`, httpOnly cookies are
sent on API requests. No backend secret belongs in the frontend environment.

### Regression stack

The backend repository's `npm run regression:stack` prints `E2E_BACKEND_URL`,
`E2E_FRONTEND_URL`, `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`. Export exactly those
four values here; this repository's config derives `BACKEND_INTERNAL_URL` and
`NEXT_PUBLIC_SITE_URL` from them and never stores them in a file.
