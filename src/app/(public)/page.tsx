import type { Metadata } from 'next';
import { CalendarDownload, HeroSection, HomeProgramsSection, StatsBar } from '@/components/home';
import { resolveCalendarState } from '@/lib/calendar';
import { showPlaceholders } from '@/lib/placeholders';
import { getCalendarPdfAvailability, getHeroVideoAvailability } from '@/lib/public-assets';
import { homeMetadata, organizationJsonLd } from '@/lib/seo';

export const metadata: Metadata = homeMetadata;

const organizationStructuredData = JSON.stringify(organizationJsonLd()).replace(/</g, '\\u003c');

/**
 * Homepage — CR-01.
 *
 * Order is fixed: hero video → statistics → 2026 OEP calendar → searchable
 * program listing. The shared Navbar and Footer come from the public layout.
 * Hero and calendar availability are resolved on the server from real files.
 */
export default function HomePage() {
  const heroAvailability = getHeroVideoAvailability();
  const calendarState = resolveCalendarState(getCalendarPdfAvailability(), showPlaceholders());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: organizationStructuredData }}
      />
      <HeroSection availability={heroAvailability} />
      <StatsBar />
      <CalendarDownload state={calendarState} />
      <HomeProgramsSection />
    </>
  );
}
