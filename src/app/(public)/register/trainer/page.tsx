import type { Metadata } from 'next';
import { PartnerRegistrationForm } from '@/components/forms';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { partnerRegistrationCopy } from '@/data/forms';

const TRAINER_DESCRIPTION =
  'Register with RE-DEFINE as a trainer. Share your details and the RE-DEFINE team will contact you.';

export const metadata: Metadata = {
  title: 'Register as Trainer',
  description: TRAINER_DESCRIPTION,
  alternates: { canonical: '/register/trainer' },
  openGraph: {
    type: 'website',
    url: '/register/trainer',
    title: 'Register as Trainer | RE-DEFINE',
    description: TRAINER_DESCRIPTION,
  },
};

export default function TrainerRegistrationPage() {
  return (
    <Section background="lavender">
      <div className="mx-auto w-full max-w-[640px]">
        <Card>
          <div className="text-center">
            <Badge variant="gold">{partnerRegistrationCopy.badge}</Badge>
            <h1 className="mt-4 font-heading text-3xl font-extrabold text-navy-900 md:text-4xl">
              {partnerRegistrationCopy.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted">
              {partnerRegistrationCopy.subtitle}
            </p>
          </div>

          <div className="mt-8">
            <PartnerRegistrationForm initialType="individual" />
          </div>
        </Card>
      </div>
    </Section>
  );
}
