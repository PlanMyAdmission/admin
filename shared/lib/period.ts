import type { SearchParams } from './search-params';

export const PERIODS = [7, 30, 90] as const;

export type Period = (typeof PERIODS)[number];

export const DEFAULT_PERIOD: Period = 30;

export const PERIOD_PARAM = 'days';

export function readPeriod(value: SearchParams[string]): Period {
  return PERIODS.find((days) => String(days) === value) ?? DEFAULT_PERIOD;
}
