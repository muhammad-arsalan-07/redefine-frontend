import type { Metadata } from 'next';
import { Badge } from '@/components/ui/Badge';
import { Section } from '@/components/ui/Section';
import { legalPageCopy } from '@/data/forms';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Draft privacy policy placeholder. The final wording is supplied and approved before launch.',
  alternates: { canonical: '/privacy-policy' },
};

const plannedSections = [
  'What we collect when you contact us or register',
  'Why we use it and who we share it with',
  'How long we keep it',
  'How you can request access, correction or deletion',
  'How to contact us about your information',
];

export default function PrivacyPolicyPage() {
  return (
    <Section background="white">
      <div className="mx-auto max-w-3xl">
        <Badge variant="warn">{legalPageCopy.badge}</Badge>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4vw,3rem)] leading-tight font-extrabold text-navy-900">
          Privacy Policy
        </h1>

        <p className="mt-6 rounded-xl border border-warn/30 bg-warn/10 p-4 text-sm text-navy-900">
          {legalPageCopy.notice}
        </p>

        <div className="mt-8 space-y-4">
          <p className="text-base leading-relaxed text-muted">
            This page is a placeholder so that every link on the site resolves. The sections below
            are the ones the finished policy has to cover.
          </p>

          <ul role="list" className="space-y-3">
            {plannedSections.map((section) => (
              <li key={section} className="rounded-xl border border-line bg-surface p-4">
                <p className="text-sm font-semibold text-navy-900">{section}</p>
                <p className="mt-1 text-sm text-muted">{legalPageCopy.pending}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
