import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Container } from './Container';

export type SectionBackground = 'white' | 'lavender' | 'navy';

const backgroundClasses: Record<SectionBackground, string> = {
  white: 'bg-white text-ink',
  lavender: 'bg-lavender-100 text-ink',
  navy: 'bg-navy-900 text-white',
};

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  background?: SectionBackground;
  /** Wrap children in the standard max-width container (default: true). */
  container?: boolean;
}

export function Section({
  background = 'white',
  container = true,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section className={cn('py-16 md:py-24', backgroundClasses[background], className)} {...props}>
      {container ? <Container>{children}</Container> : children}
    </section>
  );
}
