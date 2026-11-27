/**
 * Home-page content shapes — CR-01 (see docs/DECISIONS.md AD-17).
 *
 * The redesigned homepage is composed of four blocks: hero video, statistics,
 * the OEP calendar download and the searchable program listing. All copy and
 * data shapes live here so the components stay free of business facts.
 */

export type StatStatus = 'derived' | 'client-confirmed' | 'placeholder';

export type StatIcon = 'star' | 'id-card' | 'map-pin';

export interface SiteStat {
  id: string;
  label: string;
  /** Confirmed value, or null when the fact has not been supplied. */
  value: string | null;
  /** Rendered directly after the value, e.g. "+". */
  suffix?: string;
  /** Small muted line below the headline figure. */
  subLabel?: string;
  /** Decorative Lucide icon shown in the card's tinted circle. */
  icon?: StatIcon;
  status: StatStatus;
  /** Displayed instead of a number when the fact is not confirmed. */
  placeholderText?: string;
}

export interface HeroContent {
  eyebrow: string;
  title: string;
  lead: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  pauseLabel: string;
  playLabel: string;
  /** Show the brand lockup over the video (off until a transparent logo exists). */
  logoInVideo: boolean;
  logoAlt: string;
}

export interface HeroVideoSource {
  src: string;
  type: string;
}

/** Result of the server-side `public/` file check passed to the hero. */
export interface HeroVideoAvailability {
  desktop: boolean;
  mobile: boolean;
  poster: boolean;
}

export interface CalendarContent {
  eyebrow: string;
  title: string;
  cardTitle: string;
  body: string;
  downloadLabel: string;
  cardDownloadLabel: string;
  href: string;
  downloadName: string;
  ariaLabel: string;
  cardAriaLabel: string;
  pendingLabel: string;
  fileTypeLabel: string;
}
