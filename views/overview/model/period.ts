import { pickParam } from '@/shared/lib/search-params';

const PERIODS = ['7', '30', '90'] as const;

const DEFAULT_PERIOD = PERIODS[0];

export const OTHER_PERIODS = PERIODS.slice(1).map((days) => ({
  value: days,
  label: periodLabel(Number(days)),
}));

export const DEFAULT_PERIOD_LABEL = periodLabel(Number(DEFAULT_PERIOD));

export function periodLabel(days: number): string {
  return `Last ${days} days`;
}

export function readPeriod(value: string | string[] | undefined): number {
  return Number(pickParam(value, PERIODS) ?? DEFAULT_PERIOD);
}

export function durationLabel(minutes: number | null): string | null {
  if (minutes === null) return null;
  const rounded = Math.round(minutes);
  if (rounded < 60) return `${rounded} min`;
  const hours = Math.floor(rounded / 60);
  if (hours >= 48) return `${Math.round(hours / 24)} days`;
  const rest = rounded % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
