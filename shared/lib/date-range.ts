import { calendarDay, dateLabel, startOfDay, zonedTime } from './calendar';

export type DateRange = {
  from: string;
  to: string;
};

type RangeGranularity = 'hour' | 'day' | 'week' | 'month';

export const DATE_RANGE_PRESETS = [
  'today',
  'last-7',
  'last-30',
  'this-month',
  'last-month',
  'last-90',
  'this-year',
] as const;

type DateRangePreset = (typeof DATE_RANGE_PRESETS)[number];

export const DATE_RANGE_PRESET_LABELS: Record<DateRangePreset, string> = {
  today: 'Today',
  'last-7': 'Last 7 days',
  'last-30': 'Last 30 days',
  'this-month': 'This month',
  'last-month': 'Last month',
  'last-90': 'Last 90 days',
  'this-year': 'This year',
};

export const DATE_RANGE_PRESET_SHORT_LABELS: Record<DateRangePreset, string> = {
  today: 'Today',
  'last-7': '7 days',
  'last-30': '30 days',
  'this-month': 'This month',
  'last-month': 'Last month',
  'last-90': '90 days',
  'this-year': 'This year',
};

const DEFAULT_DATE_RANGE_PRESET: DateRangePreset = 'last-30';

export const MAX_RANGE_DAYS = 730;

const DAY_MS = 86_400_000;
const DAILY_MAX_DAYS = 90;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

const LEGACY_RANGES: Record<string, DateRangePreset | number> = {
  '24h': 'today',
  '7d': 'last-7',
  '30d': 'last-30',
  '90d': 'last-90',
  '12m': 365,
};

type Raw = string | string[] | undefined | null;

function one(value: Raw): string | null {
  return typeof value === 'string' ? value : null;
}

function keyOf(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

function timeOf(key: string): number {
  return Date.parse(`${key}T00:00:00.000Z`);
}

function isDayKey(value: string | null): value is string {
  return (
    value !== null && DAY_KEY.test(value) && keyOf(timeOf(value)) === value
  );
}

export function todayKey(timeZone: string, now: Date = new Date()): string {
  return calendarDay(now, timeZone);
}

function shift(key: string, days: number): string {
  return keyOf(timeOf(key) + days * DAY_MS);
}

function lastDays(today: string, days: number): DateRange {
  return { from: shift(today, 1 - days), to: today };
}

export function presetRange(preset: DateRangePreset, today: string): DateRange {
  const [year, month] = today.split('-');
  switch (preset) {
    case 'today':
      return { from: today, to: today };
    case 'last-7':
      return lastDays(today, 7);
    case 'last-30':
      return lastDays(today, 30);
    case 'this-month':
      return { from: `${year}-${month}-01`, to: today };
    case 'last-month': {
      const end = shift(`${year}-${month}-01`, -1);
      return { from: `${end.slice(0, 7)}-01`, to: end };
    }
    case 'last-90':
      return lastDays(today, 90);
    case 'this-year':
      return { from: `${year}-01-01`, to: today };
  }
}

export function widestRange(today: string): DateRange {
  return lastDays(today, MAX_RANGE_DAYS);
}

export function rangeDays({ from, to }: DateRange): number {
  return Math.round((timeOf(to) - timeOf(from)) / DAY_MS) + 1;
}

export function trailingRange(range: DateRange, days: number): DateRange {
  return rangeDays(range) <= days
    ? range
    : { from: shift(range.to, 1 - days), to: range.to };
}

function isValidRange(range: DateRange, today: string): boolean {
  return (
    isDayKey(range.from) &&
    isDayKey(range.to) &&
    range.from <= range.to &&
    range.to <= today &&
    rangeDays(range) <= MAX_RANGE_DAYS
  );
}

export function readDateRange(
  search: { from?: Raw; to?: Raw; range?: Raw },
  today: string,
): DateRange {
  const from = one(search.from);
  const to = one(search.to);
  if (from && to) {
    const range = { from, to };
    if (isValidRange(range, today)) return range;
  }

  const legacy = LEGACY_RANGES[one(search.range) ?? ''];
  if (typeof legacy === 'number') return lastDays(today, legacy);
  return presetRange(legacy ?? DEFAULT_DATE_RANGE_PRESET, today);
}

export function matchingPreset(
  range: DateRange,
  today: string,
): DateRangePreset | null {
  return (
    DATE_RANGE_PRESETS.find((preset) => {
      const candidate = presetRange(preset, today);
      return candidate.from === range.from && candidate.to === range.to;
    }) ?? null
  );
}

function dayLabelOf(key: string): string {
  return dateLabel(zonedTime(new Date(timeOf(key)), 'UTC'));
}

export function spanLabel({ from, to }: DateRange): string {
  if (from === to) return dayLabelOf(from);
  const [start, end] = [dayLabelOf(from), dayLabelOf(to)];
  return from.slice(0, 4) === to.slice(0, 4)
    ? `${start.slice(0, start.lastIndexOf(' '))} – ${end}`
    : `${start} – ${end}`;
}

export function rangeLabel(range: DateRange, today: string): string {
  const preset = matchingPreset(range, today);
  return preset ? DATE_RANGE_PRESET_LABELS[preset] : spanLabel(range);
}

export function shortRangeLabel(range: DateRange, today: string): string {
  const preset = matchingPreset(range, today);
  if (preset) return DATE_RANGE_PRESET_SHORT_LABELS[preset];
  const label = spanLabel(range);
  const year = ` ${today.slice(0, 4)}`;
  return range.to.slice(0, 4) === today.slice(0, 4) && label.endsWith(year)
    ? label.slice(0, -year.length)
    : label;
}

export function rangeWindow(
  { from, to }: DateRange,
  timeZone: string,
  now: Date = new Date(),
): { from: string; to: string } {
  const end = Math.min(
    startOfDay(shift(to, 1), timeZone).getTime() - 1,
    now.getTime(),
  );
  return {
    from: startOfDay(from, timeZone).toISOString(),
    to: new Date(end).toISOString(),
  };
}

export function rangeGranularity(
  range: DateRange,
  { hourly = false }: { hourly?: boolean } = {},
): RangeGranularity {
  const days = rangeDays(range);
  if (hourly && days === 1) return 'hour';
  return days <= DAILY_MAX_DAYS ? 'day' : 'month';
}

export function rangeTrend(
  range: DateRange,
): Exclude<RangeGranularity, 'hour'> {
  const days = rangeDays(range);
  if (days <= 7) return 'day';
  return days <= DAILY_MAX_DAYS ? 'week' : 'month';
}

export function dateOfKey(key: string): Date {
  return new Date(timeOf(key));
}

export function keyOfDate(date: Date): string {
  return keyOf(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}
