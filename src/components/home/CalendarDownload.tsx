import { CalendarDownloadButton } from '@/components/calendar/CalendarDownloadButton';
import { Section } from '@/components/ui/Section';
import { calendarContent } from '@/data/calendar';
import type { CalendarState } from '@/lib/calendar';

export interface CalendarDownloadProps {
  state: CalendarState;
}

/**
 * 2026 OEP calendar download — CR-01.
 *
 * `state` is resolved on the server from the real file check. A missing PDF is
 * never faked: production hides the section, review mode shows a disabled
 * button with an explicit pending badge.
 */
export function CalendarDownload({ state }: CalendarDownloadProps) {
  if (state.status === 'hidden') return null;

  return (
    <Section background="lavender" aria-labelledby="calendar-heading">
      <div className="flex flex-col items-start gap-8 rounded-3xl border border-navy-900/10 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between md:p-10">
        <div className="max-w-2xl">
          <p className="text-[0.8125rem] leading-tight font-semibold tracking-[0.12em] text-indigo-600 uppercase">
            {calendarContent.eyebrow}
          </p>
          <h2 id="calendar-heading" className="mt-3 text-lg leading-tight font-semibold sm:text-xl">
            {calendarContent.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{calendarContent.body}</p>
        </div>

        <div className="flex w-full flex-col items-start gap-3 md:w-auto md:items-end">
          <CalendarDownloadButton
            state={state}
            label={calendarContent.downloadLabel}
            ariaLabel={calendarContent.ariaLabel}
            size="lg"
          />
        </div>
      </div>
    </Section>
  );
}
