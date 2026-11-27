import type { Metadata } from 'next';
import { PartnerRegistrationForm } from '@/components/forms';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { instituteRegistrationCopy } from '@/data/forms';

export const metadata: Metadata = {
  title: 'Register as Institute',
  description: instituteRegistrationCopy.lead,
  alternates: { canonical: '/register/institute' },
  openGraph: {
    type: 'website',
    url: '/register/institute',
    title: 'Register as Institute | RE-DEFINE',
    description: instituteRegistrationCopy.lead,
  },
};

export default function InstituteRegistrationPage() {
  return (
    <Section background="lavender">
      <div className="mx-auto w-full max-w-[640px]">
        <Card>
          <div className="text-center">
            <Badge variant="gold">{instituteRegistrationCopy.eyebrow}</Badge>
            <h1 className="mt-4 font-heading text-3xl font-extrabold text-navy-900 md:text-4xl">
              {instituteRegistrationCopy.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted">
              {instituteRegistrationCopy.lead}
            </p>
          </div>

          <div className="mt-8">
            <PartnerRegistrationForm initialType="institute" />
          </div>
        </Card>
      </div>
    </Section>
  );
}
