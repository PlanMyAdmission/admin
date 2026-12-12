export const EMPTY_VALUE = '–';

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export function toBytes(value: number | string | null | undefined): number {
  if (value == null || value === '') return 0;
  const parsed = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatBytes(bytes: number | string | null | undefined): string {
  if (bytes == null || bytes === '') return EMPTY_VALUE;

  let value = typeof bytes === 'string' ? Number(bytes) : bytes;
  if (!Number.isFinite(value)) return EMPTY_VALUE;
  if (value <= 0) return '0 B';

  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  const rounded =
    value >= 100 || unit === 0 ? Math.round(value) : Number(value.toFixed(1));
  return `${rounded} ${UNITS[unit]}`;
}

export function greetingFor(hour: number): string {
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}`
    : `${minutes}:${rest}`;
}

type NumberFormatter = {
  number: (
    value: number,
    format: 'percent' | 'smallPercent' | 'rating' | 'points' | 'percentChange',
  ) => string;
};

export type DeltaKind = 'change' | 'points';

export function formatDelta(
  formatter: NumberFormatter,
  delta: number,
  kind: DeltaKind,
): string {
  return kind === 'points'
    ? `${formatter.number(delta * 100, 'points')} pts`
    : formatter.number(delta, 'percentChange');
}

const SMALL_RATE = 0.1;

export function formatRate(
  formatter: NumberFormatter,
  value: number | null | undefined,
): string {
  if (value == null) return EMPTY_VALUE;
  return formatter.number(
    value,
    value > 0 && value < SMALL_RATE ? 'smallPercent' : 'percent',
  );
}

export function formatRating(
  formatter: NumberFormatter,
  value: number | null | undefined,
): string {
  return value == null ? EMPTY_VALUE : formatter.number(value, 'rating');
}

export function joinWords(words: string[]): string {
  if (words.length < 2) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
}
