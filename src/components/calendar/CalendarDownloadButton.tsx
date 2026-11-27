import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles, type ButtonSize } from '@/components/ui/Button';
import { calendarContent } from '@/data/calendar';
import type { CalendarState } from '@/lib/calendar';

export interface CalendarDownloadButtonProps {
  state: CalendarState;
  label: string;
  ariaLabel: string;
  size?: ButtonSize;
  fullWidthOnMobile?: boolean;
}

/**
 * Shared PDF control for the Home banner and the Calendar card. The filename
 * and pending wording come from `calendarContent`; the caller only supplies the
 * section-specific label and aria-label.
 */
export function CalendarDownloadButton({
  state,
  label,
  ariaLabel,
  size = 'lg',
  fullWidthOnMobile = false,
}: CalendarDownloadButtonProps) {
  if (state.status === 'hidden') return null;

  if (state.status === 'download') {
    return (
      <a
        href={state.href}
        download={state.downloadName}
        aria-label={ariaLabel}
        className={buttonStyles({
          size,
          className: fullWidthOnMobile ? 'w-full md:w-auto' : undefined,
        })}
      >
        {label}
      </a>
    );
  }

  return (
    <>
      <Button
        type="button"
        size={size}
        disabled
        aria-label={ariaLabel}
        className={fullWidthOnMobile ? 'w-full md:w-auto' : undefined}
      >
        {label}
      </Button>
      <Badge variant="warn">{calendarContent.pendingLabel}</Badge>
    </>
  );
}
