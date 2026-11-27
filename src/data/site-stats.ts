import { showPlaceholders } from '@/lib/placeholders';
import type { SiteStat } from '@/types/home';

/**
 * Homepage statistics — CR-01c / CR-04.
 *
 * The programs count is now live from the public API and is rendered by
 * `StatsBar`; only owner-confirmed static stats remain here.
 */
// TODO(CONTENT): values supplied by the project owner (taken from the client's design reference). Confirm with the client before launch.
export const siteStats: SiteStat[] = [
  {
    id: 'experts',
    label: 'Experts',
    value: '9',
    suffix: '+',
    subLabel: 'Certified Trainers',
    icon: 'id-card',
    status: 'client-confirmed',
  },
  {
    id: 'cities',
    label: 'Cities',
    value: '5',
    suffix: '+',
    subLabel: 'Across Pakistan',
    icon: 'map-pin',
    status: 'client-confirmed',
  },
];

/** Statistics that may render in the current environment. */
export function getVisibleStats(): SiteStat[] {
  return siteStats.filter((stat) => stat.status !== 'placeholder' || showPlaceholders());
}
