import { calendarContent } from '@/data/calendar';

/**
 * What a calendar download section should render — CR-01 / Phase D.
 *
 * - `download`: the real PDF exists; render a link with a `download` filename
 *   and, when the server could read it, a human-readable file size.
 * - `pending`: no PDF and placeholders are enabled; render a disabled button
 *   plus a visible pending badge so the gap is obvious during review.
 * - `hidden`: no PDF in production; render nothing at all.
 */
export type CalendarState =
  | { status: 'download'; href: string; downloadName: string; sizeLabel?: string }
  | { status: 'pending' }
  | { status: 'hidden' };

function formatSizeLabel(sizeBytes: number | undefined): string | undefined {
  if (typeof sizeBytes !== 'number' || !Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return undefined;
  }

  const megabytes = sizeBytes / 1024 / 1024;
  const size = megabytes >= 1 ? `${megabytes.toFixed(1)} MB` : `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  return `${calendarContent.fileTypeLabel}, ${size}`;
}

export function resolveCalendarState(
  pdfAvailable: boolean,
  placeholders: boolean,
  sizeBytes?: number,
): CalendarState {
  if (pdfAvailable) {
    const sizeLabel = formatSizeLabel(sizeBytes);
    return {
      status: 'download',
      href: calendarContent.href,
      downloadName: calendarContent.downloadName,
      ...(sizeLabel ? { sizeLabel } : {}),
    };
  }

  return placeholders ? { status: 'pending' } : { status: 'hidden' };
}
