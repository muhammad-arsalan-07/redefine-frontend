import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { homeCopy } from '@/data/home';

export function CtaBanner() {
  return (
    <Section
      background="navy"
      className="relative overflow-hidden bg-linear-to-br from-navy-950 via-navy-900 to-indigo-600"
    >
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl"
      />

      <div className="relative max-w-3xl">
        <SectionHeading
          eyebrow={homeCopy.cta.eyebrow}
          title={homeCopy.cta.title}
          lead={homeCopy.cta.body}
          tone="dark"
        />

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={homeCopy.cta.primary.href}
            className={buttonStyles({ variant: 'primary', size: 'lg' })}
          >
            {homeCopy.cta.primary.label}
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
          <Link
            href={homeCopy.cta.secondary.href}
            className={buttonStyles({
              variant: 'outline',
              size: 'lg',
              className: 'border-white/70 text-white hover:bg-white hover:text-navy-900',
            })}
          >
            {homeCopy.cta.secondary.label}
          </Link>
        </div>
      </div>
    </Section>
  );
}
