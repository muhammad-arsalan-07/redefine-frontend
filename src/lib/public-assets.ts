import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { calendarContent } from '@/data/calendar';
import { heroVideo } from '@/data/home-hero';
import type { HeroVideoAvailability } from '@/types/home';

/**
 * Server-side checks for optional media in `public/` — CR-01.
 *
 * The homepage must never pretend a missing asset exists. These helpers run on
 * the server (they use `node:fs`) and the result is passed to the client hero.
 * When a file is missing the section degrades gracefully and a warning is
 * printed during development and production builds.
 */
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const warned = new Set<string>();

function shouldWarn(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.NEXT_PHASE === 'phase-production-build';
}

function warnMissing(label: string, publicPath: string, hint: string): void {
  if (warned.has(publicPath)) return;
  warned.add(publicPath);
  if (!shouldWarn()) return;
  console.warn(`[CR-01] ${label} missing: public${publicPath}. ${hint}`);
}

function localPublicPath(publicPath: string): string {
  return path.join(PUBLIC_DIR, publicPath.slice(1));
}

/** True when a site-relative path exists inside `public/`. */
export function publicFileExists(publicPath: string): boolean {
  if (!publicPath.startsWith('/')) return false;
  return existsSync(localPublicPath(publicPath));
}

/** Which hero media files are present. The mobile source is optional. */
export function getHeroVideoAvailability(): HeroVideoAvailability {
  const desktop = publicFileExists(heroVideo.desktop.src);
  const mobile = publicFileExists(heroVideo.mobile.src);
  const poster = publicFileExists(heroVideo.poster);

  if (!desktop) {
    warnMissing(
      'Hero video',
      heroVideo.desktop.src,
      'Add the approved desktop video, or the hero will show the poster image only.',
    );
  }
  if (!poster) {
    warnMissing(
      'Hero poster',
      heroVideo.poster,
      'Add a 16:9 poster image so the hero has a fast, stable LCP element.',
    );
  }

  return { desktop, mobile, poster };
}

export interface CalendarPdfInfo {
  available: boolean;
  sizeBytes?: number;
}

/** Presence and readable size of the shared 2026 OEP calendar PDF. */
export function getCalendarPdfInfo(): CalendarPdfInfo {
  if (!publicFileExists(calendarContent.href)) {
    warnMissing(
      '2026 OEP calendar PDF',
      calendarContent.href,
      'The calendar download stays hidden in production until the approved file is added.',
    );
    return { available: false };
  }

  try {
    return { available: true, sizeBytes: statSync(localPublicPath(calendarContent.href)).size };
  } catch {
    return { available: true };
  }
}

/** True when the 2026 OEP calendar PDF is present. */
export function getCalendarPdfAvailability(): boolean {
  return getCalendarPdfInfo().available;
}
