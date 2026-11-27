# Calendar dates — verified rule (Phase B)

> Historical verification note; backend source paths below are provenance and are not available in this frontend-only repository.

Frontend-only date utilities and program indexing for the future calendar UI.
The `/calendar` page itself is unchanged by this phase.

## Verified backend behaviour

- Every public program write accepts a strict `YYYY-MM-DD` string
  (`backend/src/programs/dto/create-program.dto.ts:34-36`,
  `create-admin-program.dto.ts:36-38`, both update DTOs; validators
  `program-date.validator.ts` and `program-start-date.validator.ts`).
- `parseProgramDate` builds a Date at **UTC midnight** using `setUTCFullYear`
  and `setUTCHours(0, 0, 0, 0)` (`backend/src/programs/program-fields.ts:15-42`).
  It rejects impossible calendar dates, including 30 February.
- `ProgramsService.toStartDate` / `toAnyStartDate` store that value as a BSON
  `Date` (`backend/src/programs/programs.service.ts:959-974, 1041-1044`;
  schema `program.schema.ts:37-38`).
- The public projection returns the Date unchanged
  (`programs.service.ts:750-770, 788-813`), so JSON serialization delivers an
  ISO-8601 UTC timestamp such as `2026-12-14T00:00:00.000Z`. Backend e2e
  fixtures may seed arbitrary instants via `dateInDays()`
  (`backend/test/public-programs.e2e-spec.ts:47-49`), and frontend unit fixtures
  may use a date-only string; **both forms are valid inputs** to the helpers.
- `totalDays` is validated in the range 1-365 (both create DTOs and
  `program.schema.ts:49-50`). The frontend clamps to that range defensively.

## Exact rule used by `src/lib/calendar/dates.ts`

1. A strict `YYYY-MM-DD` string is already a UTC calendar date. Validate it as
   a real calendar date and return it verbatim. No parsing through local time.
2. Any other parseable value (ISO timestamp with `Z` or an offset, a zone-less
   ISO timestamp, or a `Date`) is an instant. An offset-less ISO timestamp is
   read as UTC (never as local time). Take its calendar date with
   `getUTCFullYear()`, `getUTCMonth()` and `getUTCDate()` and format
   `YYYY-MM-DD`.
   - `2026-12-13T23:59:59.999Z` → `2026-12-13`
   - `2026-12-14T00:00:00.001Z` → `2026-12-14`
   - `2026-12-31T23:59:59.000Z` → `2026-12-31`
   - `2027-01-01T00:00:00.000Z` → `2027-01-01`
   - `2026-12-14T23:30:00+05:00` → `2026-12-14` (UTC instant `18:30Z`)
3. Missing, malformed or impossible values return `null`; they never throw.
4. `addDays`, `getMonthGrid`, `parseDateKey`, labels and comparisons use UTC
   arithmetic/formatters only. `getTodayKey()` is the single deliberate
   exception: it uses the viewer's local calendar date.
5. Date-only display formatting continues to reuse `formatProgramDate` /
   `formatProgramTime` from `src/lib/programs.ts` (UTC `Intl` formatter), so
   calendar and program cards show the same date and time.

## Settings (`src/lib/calendar/config.ts`)

- `WEEK_STARTS_ON = 1` (Monday).
- `PROGRAM_SPANS_FULL_DURATION = true`: a program with `totalDays: N` occupies
  N consecutive days starting on `startDate`, inclusive.

## Visibility

Public visibility (approved + published + eligible owner, and visible
category/location references) is enforced by the backend. The frontend indexes
only the programs returned by `usePublicPrograms`; it does not reimplement or
bypass that rule. There is no date filter or pagination on `GET /programs` (the
backend caps the list at 500) and no new request path was added.

## Date tests

`src/lib/calendar/dates.test.ts` runs under multiple `TZ` values on Windows:

```powershell
$env:TZ = 'Asia/Karachi'; npm.cmd run test -- --run src/lib/calendar/dates.test.ts
$env:TZ = 'America/Los_Angeles'; npm.cmd run test -- --run src/lib/calendar/dates.test.ts
```
