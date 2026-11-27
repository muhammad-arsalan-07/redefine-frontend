/**
 * Calendar settings shared by the date and program helpers.
 * Both are single constants so later phases do not duplicate policy.
 */

/** Monday-first week, matching the site's working-week convention. */
export const WEEK_STARTS_ON = 1;

/** A program with totalDays N occupies N consecutive days from startDate. */
export const PROGRAM_SPANS_FULL_DURATION = true;
