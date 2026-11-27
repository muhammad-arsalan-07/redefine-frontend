import { aboutPhilosophy } from '@/data/about';

export interface PhilosophyCalloutProps {
  quote?: string;
}

export function PhilosophyCallout({ quote = aboutPhilosophy.quote }: PhilosophyCalloutProps) {
  return (
    <blockquote className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-8 md:p-10">
      <p className="font-heading text-2xl leading-snug font-bold text-white md:text-3xl">
        &ldquo;{quote}&rdquo;
      </p>
    </blockquote>
  );
}
