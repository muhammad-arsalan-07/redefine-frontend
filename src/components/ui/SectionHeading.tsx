import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'left',
  tone = 'light',
  as: Heading = 'h2',
  id,
  className,
}: SectionHeadingProps) {
  const isCentered = align === 'center';
  const isDark = tone === 'dark';

  return (
    <div className={cn(isCentered && 'text-center', className)}>
      {eyebrow ? (
        <p
          className={cn(
            'text-[0.8125rem] leading-tight font-semibold tracking-[0.12em] uppercase',
            isDark ? 'text-gold-500' : 'text-indigo-600',
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <Heading id={id} className={cn(eyebrow && 'mt-3', isDark && 'text-white')}>
        {title}
      </Heading>
      <div
        aria-hidden="true"
        className={cn('mt-4 h-1 w-12 rounded-full bg-gold-500', isCentered && 'mx-auto')}
      />
      {lead ? (
        <p
          className={cn(
            'mt-4 max-w-2xl text-lg leading-relaxed',
            isCentered && 'mx-auto',
            isDark ? 'text-white/75' : 'text-muted',
          )}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
