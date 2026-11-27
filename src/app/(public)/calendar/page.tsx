import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CalendarDownloadCard } from '@/components/calendar/CalendarDownloadCard';
import { CalendarSkeleton } from '@/components/calendar/CalendarSkeleton';
import { CalendarView } from '@/components/calendar/CalendarView';
import { Section } from '@/components/ui/Section';
import { resolveCalendarState } from '@/lib/calendar';
import { showPlaceholders } from '@/lib/placeholders';
import { getCalendarPdfInfo } from '@/lib/public-assets';

export const metadata: Metadata = {
  title: 'Program Calendar | RE-DEFINE',
  description: 'Browse RE-DEFINE programs by date and download the 2026 OEP calendar.',
};

export default function CalendarPage() {
  const pdf = getCalendarPdfInfo();
  const calendarState = resolveCalendarState(pdf.available, showPlaceholders(), pdf.sizeBytes);

  return (
    <Section background="white" className="pb-20 md:pb-28">
      <header className="max-w-2xl">
        <h1 className="font-heading text-[clamp(2rem,4vw,3rem)] leading-tight font-extrabold text-navy-900">
          Calendar
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Browse upcoming RE-DEFINE programs by date.
        </p>
      </header>

      <CalendarDownloadCard state={calendarState} className="mt-8 md:mt-10" />

      <div className="mt-8 md:mt-10">
        <Suspense fallback={<CalendarSkeleton />}>
          <CalendarView />
        </Suspense>
      </div>
    </Section>
  );
}
