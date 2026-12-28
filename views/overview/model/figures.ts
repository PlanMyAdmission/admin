import type { LeadFigures, LeadStats } from '@/entities/lead';
import { shortDate } from '@/shared/lib/calendar';
import { durationLabel } from '@/shared/lib/duration';

export type Figure = {
  key: keyof LeadFigures;
  label: string;
  nothing: string;
  duration?: boolean;
};

export const FIGURES: readonly Figure[] = [
  { key: 'total', label: 'New leads', nothing: 'No new leads' },
  {
    key: 'median_minutes_to_contact',
    label: 'Usual time to first call',
    nothing: 'No calls made',
    duration: true,
  },
  {
    key: 'booked',
    label: 'Counselling booked',
    nothing: 'No counselling booked',
  },
  { key: 'enrolled', label: 'Enrolled', nothing: 'No one enrolled' },
];

export function figureText(figure: Figure, value: number | null): string {
  if (value === null) return 'None yet';
  return figure.duration ? durationLabel(value) : String(value);
}

export function changeText(figure: Figure, stats: LeadStats): string | null {
  const now = stats[figure.key];
  const before = stats.previous[figure.key];
  if (now === null || !before) return null;
  if (Math.round(now) === Math.round(before)) return 'Same as before';
  return `${now > before ? 'Up' : 'Down'} from ${figureText(figure, before)}`;
}

export function spanLabel({ from, to }: { from: string; to: string }): string {
  return from === to
    ? shortDate(from)
    : `${shortDate(from)} to ${shortDate(to)}`;
}
