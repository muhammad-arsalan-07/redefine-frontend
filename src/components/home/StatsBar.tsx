'use client';

import useSWR from 'swr';
import { IdCard, MapPin, Star, type LucideIcon } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { fetchPublicPrograms } from '@/lib/api/public';
import { getVisibleStats } from '@/data/site-stats';
import { cn } from '@/lib/utils';
import type { StatIcon } from '@/types/home';

const statIcons: Record<StatIcon, LucideIcon> = {
  star: Star,
  'id-card': IdCard,
  'map-pin': MapPin,
};

const iconTints: Record<StatIcon, string> = {
  star: 'bg-stat-star-tint text-stat-star-strong',
  'id-card': 'bg-stat-id-tint text-stat-id-strong',
  'map-pin': 'bg-stat-pin-tint text-stat-pin-strong',
};

export function StatsBar() {
  const { data: programs, error, isLoading } = useSWR('public-programs', fetchPublicPrograms, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  const staticStats = getVisibleStats().filter((stat) => stat.id !== 'programs');
  const programCount = !isLoading && !error ? (programs?.length ?? 0) : 0;
  const showProgramCount = !isLoading && !error && programCount > 0;

  const stats = [
    ...(showProgramCount
      ? [
          {
            id: 'programs',
            label: 'Programs',
            value: String(programCount),
            suffix: '',
            subLabel: 'Verified & Approved',
            icon: 'star' as const,
            status: 'client-confirmed' as const,
          },
        ]
      : []),
    ...staticStats,
  ];

  if (stats.length === 0) return null;

  return (
    <section aria-label="RE-DEFINE at a glance" className="bg-lavender-50">
      <Container>
        <ul className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-2 md:grid-cols-3 md:gap-5 md:py-8">
          {stats.map((stat) => {
            const icon = stat.icon ?? 'star';
            const Icon = statIcons[icon];
            const value = `${stat.value ?? stat.placeholderText ?? ''}${stat.suffix ?? ''}`;

            return (
              <li
                key={stat.id}
                className="flex min-h-20 items-center gap-4 rounded-[2rem] border border-line/60 bg-white px-5 py-4 shadow-stat transition-shadow hover:shadow-stat-hover"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                    iconTints[icon],
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-[1.0625rem] leading-tight font-bold text-navy-900">
                    {`${value} ${stat.label}`}
                  </p>
                  {stat.subLabel ? (
                    <p className="mt-0.5 text-[0.8125rem] leading-snug text-muted">
                      {stat.subLabel}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
