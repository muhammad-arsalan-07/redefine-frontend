import { siteConfig } from '@/config/site';
import type { HeroContent, HeroVideoSource } from '@/types/home';

/**
 * Hero copy and media paths — CR-01.
 *
 * Copy uses only confirmed DOCX facts: the tagline and the Karachi, Pakistan
 * service description already used in site metadata. No statistics, client
 * names or certifications are invented.
 */
export const heroContent: HeroContent = {
  eyebrow: 'Corporate Training & Consulting',
  title: siteConfig.tagline,
  lead: 'Corporate training, learning and development, and organizational change management in Karachi, Pakistan.',
  primaryCta: { label: 'Explore Programs', href: '#programs' },
  secondaryCta: { label: 'Get in Touch', href: '/contact' },
  pauseLabel: 'Pause background video',
  playLabel: 'Play background video',
  // Default is off: logo-full.png has a white background, not transparency.
  logoInVideo: false,
  logoAlt: `${siteConfig.name} logo`,
};

/**
 * Hero media configuration.
 *
 * Drop the real files in place; no code change is required:
 *   public/videos/hero.mp4         (desktop, 16:9, H.264)
 *   public/videos/hero-mobile.mp4  (optional portrait crop)
 *   public/images/hero/hero-poster.webp
 *
 * The server checks that the files exist and the client attaches the source
 * only after first paint, so a missing file never produces a fake video.
 */
export const heroVideo = {
  desktop: { src: '/videos/hero.mp4', type: 'video/mp4' } satisfies HeroVideoSource,
  mobile: { src: '/videos/hero-mobile.mp4', type: 'video/mp4' } satisfies HeroVideoSource,
  poster: '/images/hero/hero-poster.webp',
  /** Below this width the mobile source is used (matches Tailwind's md breakpoint). */
  mobileBreakpoint: 768,
} as const;
