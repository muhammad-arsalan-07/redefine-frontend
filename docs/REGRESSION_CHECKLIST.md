# Regression checklist (CR-03 through Phase 14)

> Historical baseline record; the split-repository two-terminal workflow in section 1.2 is the current frontend regression procedure. Backend paths and counts below are provenance, not instructions for this repository.

Project: **RE-DEFINE Corporate Training & Consulting Website**
Baseline: `pre-cr03-baseline` (CR-03 Phase 1). Current branch: `cr03/phase-14-qa-security`.

This document is the safety net for CR-03. It records how to prove that the pre-CR-03
behaviour still works, how the implemented institute/program flow is verified end to end,
and which checks remain manual. Phase 14 added dedicated lifecycle/security suites and a
shared disposable regression environment; the original v1 checks below remain part of the
gate.

## M13 final gate

The Phase 14 command counts below remain historical. For the current SQL
compatibility gate, use the exact commands and results in
`docs/DATABASE_COMPATIBILITY.md`: backend unit/live-SQL/e2e/contract suites and
the frontend regression suite were run on MySQL 8.4.13, MariaDB 10.11.19 and
MariaDB 11.4.13. The live SQL suite now also asserts exact ENUM value sets,
`max_allowed_packet` and one-connection pool exhaustion; login injection and
direct self-service status-change attempts are covered in the e2e suite.

---

## 1. Automated suite

### 1.1 What it covers

`npm run test:regression` runs four Playwright specs (21 tests total):

- `frontend/e2e/regression.spec.ts` — 13 pre-CR-03 + registration coverage tests.
- `frontend/e2e/cr03-flow.spec.ts` — 1 full lifecycle test.
- `frontend/e2e/cr03-security.spec.ts` — 6 browser-level security tests.
- `frontend/e2e/cr04-flow.spec.ts` — 1 catalog, image, reference and visibility test.

The original regression spec covers:

| # | Area | Test |
|---|------|------|
| 1 | Public pages | Home page sections: hero heading and CTAs, stats bar, calendar heading, program search and listing |
| 2 | Public pages | About, Programs, Contact and registration pages render their heading |
| 3 | Public pages | Registration routes preselect the requested type |
| 4 | Public pages | Deprecated `/register/business` alias returns `404` with no `Location` |
| 5 | Public pages | No public page links to `/admin`; `/admin/*` and `/institute/*` carry `X-Robots-Tag: noindex, nofollow` |
| 6 | Programs | Search updates the URL, category filter works, filters clear, program detail page opens |
| 7 | Forms | Trainer registration shows every client-side validation message on an empty submit |
| 8 | Forms | Trainer registration succeeds and a duplicate e-mail returns the friendly 409 message |
| 9 | Forms | Institute registration succeeds and a duplicate company is rejected |
| 10 | Forms | Contact form submission succeeds |
| 11 | Admin | Admin login works, logout clears the session, `/admin` redirects to login afterwards |
| 12 | Admin | Trainer application review: search, detail, status and notes persistence |
| 13 | Admin | Institute application review: search, detail, status and notes persistence |

Phase 14 and later additions:

| # | Area | Test |
|---|------|------|
| 14 | CR-03 flow | Institute registration → admin approval → temporary password → forced change → program creation → admin approval/publish → public catalogue detail |
| 15 | Security | Every protected admin/institute route redirects without its cookie |
| 16 | Security | Foreign `Origin` state changes are rejected without changing server state |
| 17 | Security | Operator-style injection objects and regex metacharacters are rejected/escaped |
| 18 | Security | Program content is sanitized before public rendering |
| 19 | Security | Errors are structured and contain no stack traces or database internals |
| 20 | Security | Stored category and location names are sanitized before public rendering |
| 21 | CR-04 flow | Catalog, image, reference, visibility and baseline flows on SQL |

### 1.2 Current split-repository workflow

The backend and frontend are separate repositories. Start the backend stack first;
it owns the disposable API and database, and prints four `E2E_*` values:

```bash
# Terminal 1 — backend repository
npm run regression:stack
# Keep this running. Copy the E2E_BACKEND_URL, E2E_FRONTEND_URL,
# E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD lines it prints.
```

Then run the frontend suite in this repository with those values exported:

```bash
# Terminal 2 — this frontend repository
npx playwright install
npm run test:regression
```

`playwright.regression.config.ts` reads only those four names. It fails fast when
any is missing, builds the frontend and serves the production build on port 3100
(or the port in `E2E_FRONTEND_URL`), and sets `BACKEND_INTERNAL_URL` from
`E2E_BACKEND_URL` for both the `/api/v1/*` rewrite and server-side program fetches.
It does **not** start or clean a database; stopping the backend stack drops its
disposable database. `reuseExistingServer` is `false`, so a stale frontend server
fails the run instead of being reused.

### 1.3 Test data and cleanup

- Every identity-backed record the suite creates uses an e-mail starting with `e2e-`.
  Programs created by the CR-03 flow start with `e2e-` in the title and slug.
- The global teardown in `e2e/regression.global-teardown.ts` is an intentional no-op.
  Backend-side cleanup and database disposal belong to the backend stack.
- The public form routes are rate limited to 5 requests per hour per route. One run stays
  inside that limit; do not raise the POST counts without checking the backend's
  `RATE_LIMITS.form`. Browser security tests use unique `X-Forwarded-For` values.

### 1.4 Prerequisites

- Node.js 26 (`.nvmrc`) and `npm ci` in this repository.
- A running backend regression stack started with `npm run regression:stack` in the
  backend repository. No backend source, secret or database value is needed here.
- Playwright browsers:
  ```bash
  npx playwright install
  ```
  On Windows, `npx playwright install chromium chromium-headless-shell winldd` also
  installs the headless shell and dependency checker explicitly.

### 1.5 Expected result

```
21 passed
```

That is 13 original/registration tests, 1 CR-03 lifecycle test, 6 browser security
tests and 1 CR-04 flow test. The first run is slower because it builds the production
frontend before Playwright starts the server.

---

## 2. Full baseline commands

Run these from the repository root unless stated otherwise. These are the Phase 14 gate
results, not the original Phase 1 counts.

| App | Command | Result |
|-----|---------|--------|
| Frontend | `cd frontend && npm run lint` | exit 0 |
| Frontend | `cd frontend && npm run typecheck` | exit 0 |
| Frontend | `cd frontend && npm run test` | 73 files, 396 tests passed |
| Frontend | `cd frontend && npm run build` | exit 0 (middleware/hero-video warnings only) |
| Frontend | `cd frontend && npm run check:content` | warnings only; no errors |
| Frontend | `cd frontend && npm run test:regression` | 19 passed |
| Backend | `cd backend && npm run lint` | blocked on this Windows host by Device Guard (`tsgolint.exe` spawn `UNKNOWN`) |
| Backend | `cd backend && npx oxlint src/ test/` | exit 0 (fallback lint) |
| Backend | `cd backend && npx tsc --noEmit -p tsconfig.build.json` | exit 0 (source-only typecheck) |
| Backend | `cd backend && npm run build` | exit 0 |
| Backend | `cd backend && npm run test` | 19 files, 100 tests passed |
| Backend | `cd backend && npm run test:e2e -- --no-file-parallelism` | 257 passed, 1 known baseline failure (see section 4) |
| Both | `npm audit --omit=dev` in `frontend/` and `backend/` | 0 vulnerabilities each |

`npm run test:e2e` must use `--no-file-parallelism`; parallel execution causes unrelated
fixture/admin interference on this machine in addition to the known assertion below. The
whole-project backend `tsc -p tsconfig.json` still reports pre-existing test typing errors
that are outside the build tsconfig; source typechecking is green.

The existing Playwright smoke suite is unchanged and separate:
`cd frontend && npm run test:e2e`.

---

## 3. Manual checks

Automation cannot cover everything. Check these by hand before and after any CR-03 phase.

### 3.1 Public site

- [ ] `/` shows hero (poster or video), statistics, calendar download and program search in that order.
- [ ] Navbar and footer links work; no link points to `/admin` or the institute panel.
- [ ] `/programs` filters by category, audience and keyword; the result count matches the cards.
- [ ] A newly approved/published program appears in `/programs` after the short cache window; a draft, rejected or unpublished program never appears.
- [ ] A program detail page renders and the breadcrumb links back to `/programs`.
- [ ] `/register/business` returns `404`; `/register/institute` still renders the institute form.
- [ ] `/about`, `/contact`, `/privacy-policy`, `/terms` render without layout breakage.
- [ ] Keyboard-only navigation reaches every interactive element; focus is always visible.
- [ ] No console errors on a normal page load.

### 3.2 Public forms

- [ ] Trainer (individual) registration succeeds and shows the thank-you panel.
- [ ] Institute registration succeeds, including the password and confirm-password fields.
- [ ] A duplicate e-mail shows the friendly duplicate message, not a raw API error.
- [ ] Institute registration succeeds and a duplicate company shows the friendly message. The legacy business intake still works, but registration uses `/register/institute`.
- [ ] Contact form succeeds (see the known defect in section 4.2).
- [ ] Honeypot field left filled rejects the submission silently.
- [ ] The sixth submission within an hour returns the rate-limit message.

### 3.3 Admin

- [ ] `/admin` redirects to `/admin/login` when there is no cookie.
- [ ] Login, logout and change-password work; a wrong password shows the generic error.
- [ ] Trainer/institute list: search, status filter, registration-type filter, date range, paging, page size.
- [ ] Trainer/institute detail: all fields, status update, notes save, values persist after reload.
- [ ] Institute account actions: issue temporary password, deactivate/reactivate; old tokens stop working after either action.
- [ ] Program review: approve/reject, publish/unpublish and audit fields; public visibility follows those changes.
- [ ] Contact messages list and detail: status `new`/`handled`, notes.
- [ ] Dashboard statistics match the lists.
- [ ] Admin and institute pages send `X-Robots-Tag: noindex, nofollow`.

### 3.4 Security (must stay server-side)

- [ ] Calling `/api/v1/admin/*` or `/api/v1/institute/*` without its own cookie returns `401`, regardless of the frontend.
- [ ] An admin cookie never opens an institute route, and an institute cookie never opens an admin route.
- [ ] A tampered or expired cookie returns `401`.
- [ ] A temporary-password institute can call only `me`, `logout` and `change-password`; a suffixed path such as `/institute/auth/change-password/evil` is still blocked.
- [ ] State-changing requests from a foreign `Origin` are rejected on `/api/v1/auth`, `/api/v1/admin` and `/api/v1/institute`.
- [ ] Operator-style injection objects and regex metacharacters are rejected or safely escaped.
- [ ] The JWT is never present in `localStorage`, `sessionStorage` or any response body.
- [ ] Validation and duplicate rules are enforced by the API, not only by the browser.
- [ ] Response envelopes stay `{ success, data, meta? }` for success and
      `{ success: false, statusCode, error, message, details?, path }` for errors, with no
      stack trace or database internals.

### 3.5 Data

- [ ] New submissions appear in SQL (`trainer_applications`, `contact_messages`) with
      `consent_accepted = 1`.
- [ ] `passwordHash` is never returned by any API response, including institute/admin detail.
- [ ] Status changes record `statusUpdatedAt` and `statusUpdatedBy`.
- [ ] e2e records, including `e2e-` programs, are removed by the global teardown.

---

## 4. Known pre-existing failures and deliberate non-changes

These items were present in the tagged baseline. Phase 14 did not change feature logic for
them because that is outside the QA/security scope; they are listed so they are not
mistaken for regressions and still need an owner decision.

### 4.1 Ampersands are HTML-escaped on input

`backend/src/common/decorators/strip-html.decorator.ts` runs `sanitize-html`, which
HTML-escapes `&`. Submitting `Learning & Development Consultant` stores
`Learning &amp; Development Consultant`.

- Failing test: `backend/test/trainer-applications.e2e-spec.ts` (assertion around line 248).
- Effect: `npm run test:e2e -- --no-file-parallelism` reports **257 passed, 1 failed** on Phase 14.
- The regression suite does not submit text containing `&`, so it stays green.

### 4.2 Contact form rejects an empty optional phone number

The browser schema allows an empty optional phone (`frontend/src/lib/validation/schemas.ts`),
and the payload sends `phone: ''`. The backend DTO marks the field `@IsOptional()` with a
phone regex, but `@IsOptional()` does not skip an empty string, so the API returns a phone
validation error and the form cannot be submitted without a phone number.

- The regression test fills the phone number and documents the workaround inline.
- Fixing it is a feature change (payload or DTO) and is out of scope for Phase 14.

### 4.3 Other accepted residual behaviour

- Institute passwords are 8–128 characters with no character-class requirement; this
  preserves the CR-02 registration contract.
- Institute logout clears the cookie but does not increment `tokenVersion`. Password
  change, temporary-password issue, deactivation and leaving approved state do rotate it.
- `.env` files remain untracked/local; placeholder or test credentials in examples and
  e2e helpers are not production secrets.
- Next.js dev/build warnings about `middleware` deprecation, the missing hero video and
  `scroll-behavior: smooth` are non-fatal and pre-existing.

---

## 5. Deliberate rule/test changes in Phase 14

Only two existing tests were changed because they asserted a rule that was deliberately
replaced:

1. `frontend/src/lib/redirects.test.ts` — the deprecated `/register/business` →
   `/register/institute` `308` redirect was removed; the test now expects `404` with no
   `Location` header (AD-21).
2. `frontend/e2e/regression.spec.ts` — the `/register/business` assertion was changed from
   a successful redirect to `404`; all other regression assertions were preserved.

No regression coverage was deleted. Additional lifecycle/security tests were added in
`frontend/e2e/cr03-flow.spec.ts`, `frontend/e2e/cr03-security.spec.ts`,
`backend/test/cr03-security.e2e-spec.ts` and `frontend/src/lib/regression-harness.test.ts`.

---

## 6. Rule for later phases

- A red suite is a blocker. Fix the code, not the test.
- Only change a test when it asserts a rule the phase deliberately replaces. List every
  such test in the phase report.
- When a rule changes (for example "programs are static"), update `docs/DECISIONS.md` in the
  same phase and extend this checklist with the new behaviour.
- Never delete regression coverage to make a phase pass.
