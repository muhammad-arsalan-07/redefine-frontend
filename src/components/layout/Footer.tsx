import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { siteConfig } from '@/config/site';
import { legalLinks, mainNav, registerLinks } from '@/data/navigation';
/* Program categories were static; footer now links to the programs listing. */
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';

const headingClasses =
  'font-heading text-sm font-semibold tracking-[0.12em] text-gold-500 uppercase';

const linkClasses =
  'text-sm text-white/70 transition hover:text-gold-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500';

/**
 * Cache Components rejects `new Date()` during prerendering, so the copyright
 * year is cached at build time and refreshed on the next deployment.
 */
async function getCopyrightYear(): Promise<number> {
  'use cache';
  return new Date().getFullYear();
}

/**
 * Site footer — CR-01 refresh.
 *
 * Keeps the shared identity and contact details from `site.config.ts`, shows
 * social profiles only when a URL is configured, and stays on the public
 * surface only.
 */
export async function Footer() {
  const year = await getCopyrightYear();
  const telephone = siteConfig.contact.phone.replace(/[^\d+]/g, '');

  return (
    <footer className="bg-navy-950 text-white">
      <Container className="py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="lg:max-w-xs">
            <Logo variant="footer" />
            <p className="mt-5 font-heading text-lg font-semibold text-white">{siteConfig.tagline}</p>
            <p className="mt-1 text-sm text-white/60">{siteConfig.location}</p>
            <SocialLinks social={siteConfig.social} className="mt-5" />
          </div>

          <nav aria-label="Quick links">
            <h2 className={headingClasses}>Quick links</h2>
            <ul className="mt-4 space-y-2.5">
              {[...mainNav, ...registerLinks].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClasses}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Programs">
            <h2 className={headingClasses}>Programs</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/programs" className={linkClasses}>
                  All Programs
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className={headingClasses}>Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                <a href={`mailto:${siteConfig.contact.email}`} className={linkClasses}>
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                <a href={`tel:${telephone}`} className={linkClasses}>
                  {siteConfig.contact.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                <span>{siteConfig.contact.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                <span>{siteConfig.contact.officeHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
