import type { CalendarContent } from '@/types/home';

/**
 * 2026 Open Enrollment Programs (OEP) calendar — CR-01.
 *
 * The approved PDF lives at
 * `public/files/re-define-2026-oep-calendar.pdf`; both the Home section and the
 * Calendar page resolve it from that real file at render/build time. A missing
 * file is never faked: production hides the download, while placeholder mode
 * shows a disabled button with a pending badge.
 */
export const calendarContent: CalendarContent = {
  eyebrow: 'Plan Your Year',
  title: 'Download the Full 2026 OEP Calendar',
  cardTitle: '2026 OEP Calendar',
  body: 'All programs, dates, and domains, plan your year ahead.',
  downloadLabel: 'DOWNLOAD CALENDAR →',
  cardDownloadLabel: 'Download PDF',
  href: '/files/re-define-2026-oep-calendar.pdf',
  downloadName: 'RE-DEFINE-2026-OEP-Calendar.pdf',
  ariaLabel: 'Download the Full 2026 OEP Calendar (Open Enrollment Programs) PDF',
  cardAriaLabel: 'Download the 2026 Open Enrollment Programs (OEP) Calendar PDF',
  pendingLabel: 'PDF pending: add public/files/re-define-2026-oep-calendar.pdf',
  fileTypeLabel: 'PDF',
};
