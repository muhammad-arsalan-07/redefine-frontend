export interface SocialLinks {
  linkedin: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  location: string;
  url: string;
  contact: {
    email: string;
    phone: string;
    address: string;
    officeHours: string;
  };
  social: SocialLinks;
}

/**
 * Single source of truth for site-wide identity and contact details.
 *
 * Placeholder policy (blueprint section 2.2 / M-01): missing business details
 * stay clearly marked with `TODO(CONTENT)` and are replaced before launch.
 * Social profiles default to `null`; the footer hides any that are not set.
 */
export const siteConfig: SiteConfig = {
  name: 'RE-DEFINE',
  tagline: 'Performance Through Reinvention',
  description:
    'RE-DEFINE — Performance Through Reinvention. Corporate training, L&D and organizational change management in Karachi, Pakistan.',
  location: 'Karachi, Pakistan',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  contact: {
    // TODO(CONTENT): replace with the official e-mail address.
    email: 'info@your-domain.example',
    // TODO(CONTENT): replace with the official phone / WhatsApp number.
    phone: '+92 000 0000000',
    // TODO(CONTENT): add the full street address (city and country are known).
    address: 'Karachi, Pakistan',
    // TODO(CONTENT): confirm official office hours.
    officeHours: 'To be confirmed',
  },
  social: {
    // TODO(CONTENT): add official profile URLs when supplied.
    linkedin: null,
    instagram: null,
    facebook: null,
    youtube: null,
  },
};
