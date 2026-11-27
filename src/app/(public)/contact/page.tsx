import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ContactForm } from '@/components/forms';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { siteConfig } from '@/config/site';
import { contactPageCopy } from '@/data/forms';

const CONTACT_DESCRIPTION =
  'Contact RE-DEFINE in Karachi, Pakistan about corporate training, learning and development and organizational change management programs.';

export const metadata: Metadata = {
  title: 'Contact',
  description: CONTACT_DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: {
    type: 'website',
    url: '/contact',
    title: 'Contact | RE-DEFINE',
    description: CONTACT_DESCRIPTION,
  },
};

function FormFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

export default function ContactPage() {
  return (
    <>
      <Section background="navy">
        <SectionHeading
          eyebrow={contactPageCopy.eyebrow}
          title={contactPageCopy.title}
          lead={contactPageCopy.lead}
          tone="dark"
        />
      </Section>

      <Section background="white">
        <div className="grid gap-10 lg:grid-cols-2">
          <Card className="h-full">
            <h2 className="font-heading text-xl font-bold text-navy-900">
              {contactPageCopy.infoTitle}
            </h2>

            <dl className="mt-6 space-y-5">
              <div>
                <dt className="text-sm font-semibold text-navy-900">
                  {contactPageCopy.emailLabel}
                </dt>
                <dd className="mt-1 text-sm text-muted">
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="font-medium text-indigo-600 underline-offset-4 hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-navy-900">
                  {contactPageCopy.phoneLabel}
                </dt>
                <dd className="mt-1 text-sm text-muted">{siteConfig.contact.phone}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-navy-900">
                  {contactPageCopy.addressLabel}
                </dt>
                <dd className="mt-1 text-sm text-muted">{siteConfig.contact.address}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-navy-900">
                  {contactPageCopy.hoursLabel}
                </dt>
                <dd className="mt-1 text-sm text-muted">{siteConfig.contact.officeHours}</dd>
              </div>
            </dl>

            <p className="mt-6 rounded-xl bg-gold-100 p-4 text-sm text-navy-900">
              {contactPageCopy.infoNote}
            </p>
          </Card>

          <div>
            <h2 className="font-heading text-xl font-bold text-navy-900">
              {contactPageCopy.formTitle}
            </h2>
            <div className="mt-6">
              <Suspense fallback={<FormFallback />}>
                <ContactForm />
              </Suspense>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
