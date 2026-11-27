import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

const HOME_TITLE = `${siteConfig.name} — ${siteConfig.tagline}`;
const ABOUT_TITLE = `About ${siteConfig.name} — ${siteConfig.tagline}`;
const ABOUT_DESCRIPTION =
  'Mehnaz Majeed helps organizations navigate change, upskill their workforce and build resilient team cultures through corporate training and L&D.';

/** Resolve a site-relative path to an absolute URL for metadata and JSON-LD. */
export function absoluteUrl(path = '/'): string {
  return new URL(path, siteConfig.url).toString();
}

/**
 * Home-page metadata — blueprint section 11.2.
 *
 * `title.absolute` bypasses the root template so the homepage does not repeat
 * the brand name. Open Graph and Twitter share the same title, description and
 * canonical URL; the existing logo is used until a dedicated 1200×630 OG image
 * is supplied.
 */
export const homeMetadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: siteConfig.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: siteConfig.name,
    title: HOME_TITLE,
    description: siteConfig.description,
    images: [
      {
        url: '/images/branding/logo-full.png',
        width: 698,
        height: 470,
        alt: `${siteConfig.name} logo`,
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: HOME_TITLE,
    description: siteConfig.description,
    images: ['/images/branding/logo-full.png'],
  },
};

/**
 * About-page metadata — blueprint section 11.2 (unique title ≤ 60 chars,
 * description ≤ 160). Open Graph and Twitter reuse the same title, description
 * and canonical URL; the existing logo is used until a dedicated OG image exists.
 */
export const aboutMetadata: Metadata = {
  title: { absolute: ABOUT_TITLE },
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/about',
    siteName: siteConfig.name,
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    images: [
      {
        url: '/images/branding/logo-full.png',
        width: 698,
        height: 470,
        alt: `${siteConfig.name} logo`,
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    images: ['/images/branding/logo-full.png'],
  },
};

export interface PersonJsonLd {
  '@context': 'https://schema.org';
  '@type': 'Person';
  name: string;
  url: string;
  jobTitle: string;
  description: string;
  address: {
    '@type': 'PostalAddress';
    addressLocality: string;
    addressCountry: string;
  };
}

/**
 * Person structured data for the About page.
 *
 * Only facts the blueprint confirms are included: the person's name, job title
 * and bio summary plus the Karachi/Pakistan locality. No social profiles, birth
 * dates or other personal details are invented; the social links stay unset
 * until the owner supplies them (M-02).
 */
export function personJsonLd(): PersonJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Mehnaz Majeed',
    url: absoluteUrl('/about'),
    jobTitle: 'Organizational Growth Catalyst & L&D Strategist',
    description:
      'Organizational growth catalyst and L&D strategist based in Karachi, Pakistan, with over six years of experience across corporate training, workforce upskilling and large-scale digital transformation.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressCountry: 'PK',
    },
  };
}

export interface OrganizationJsonLd {
  '@context': 'https://schema.org';
  '@type': 'Organization';
  name: string;
  url: string;
  logo: string;
  description: string;
  address: {
    '@type': 'PostalAddress';
    addressLocality: string;
    addressCountry: string;
  };
}

/**
 * Organization structured data for the homepage.
 *
 * Only facts the blueprint confirms are included: name, logo, URL and the
 * Karachi/Pakistan locality. No phone number, street address or other contact
 * detail is invented.
 */
export function organizationJsonLd(): OrganizationJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/branding/logo-full.png'),
    description: siteConfig.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressCountry: 'PK',
    },
  };
}
