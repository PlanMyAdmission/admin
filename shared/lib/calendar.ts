const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export type ZonedTime = {
  year: number;
  month: number;
  day: number;
  weekday: string;
  hour: number;
  minute: number;
  zone: string;
};

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
      timeZoneName: 'short',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

export function parseTimestamp(value: string): Date {
  const timestamp = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)
    ? value
    : `${value}Z`;
  return new Date(timestamp);
}

export function zonedTime(date: Date, timeZone: string): ZonedTime {
  const parts = Object.fromEntries(
    formatterFor(timeZone)
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    weekday: parts.weekday,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    zone: parts.timeZoneName,
  };
}

export function addDays(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number);
  return dayKey(year, month, day + days);
}

function dayKey(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

export function dayOf({ year, month, day }: ZonedTime): string {
  return dayKey(year, month, day);
}

export function calendarDay(date: Date, timeZone: string): string {
  return dayOf(zonedTime(date, timeZone));
}

const MINUTE_MS = 60_000;

function offsetAt(time: number, timeZone: string): number {
  const { year, month, day, hour, minute } = zonedTime(
    new Date(time),
    timeZone,
  );
  const minuteStart = Math.floor(time / MINUTE_MS) * MINUTE_MS;
  return Date.UTC(year, month - 1, day, hour, minute) - minuteStart;
}

export function startOfDay(key: string, timeZone: string): Date {
  const midnight = Date.parse(`${key}T00:00:00.000Z`);
  const guess = midnight - offsetAt(midnight, timeZone);
  const settled = new Date(midnight - offsetAt(guess, timeZone));
  return calendarDay(settled, timeZone) === key ? settled : new Date(guess);
}

export function clockLabel({ hour, minute }: ZonedTime): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function dateLabel({ year, month, day }: ZonedTime): string {
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function dayLabel(time: ZonedTime, today: ZonedTime | null): string {
  if (!today) return dateLabel(time);
  if (dayOf(time) === dayOf(today)) return 'Today';
  if (dayOf(time) === dayKey(today.year, today.month, today.day - 1)) {
    return 'Yesterday';
  }
  if (dayOf(time) === dayKey(today.year, today.month, today.day + 1)) {
    return 'Tomorrow';
  }
  if (time.year === today.year) {
    return `${time.weekday}, ${time.day} ${MONTHS[time.month - 1]}`;
  }
  return dateLabel(time);
}

export function startOfTomorrow(now: Date, timeZone: string): Date {
  return startOfDay(addDays(calendarDay(now, timeZone), 1), timeZone);
}

export function whenLabel(date: Date, now: number, timeZone: string): string {
  const time = zonedTime(date, timeZone);
  const day = dayLabel(time, zonedTime(new Date(now), timeZone));
  return `${day}${day === 'Today' ? ' ' : ', '}${clockLabel(time)}`;
}

export function whenInText(date: Date, now: number, timeZone: string): string {
  return whenLabel(date, now, timeZone).replace(
    /^(Today|Tomorrow|Yesterday)/,
    (day) => day.toLowerCase(),
  );
}

export function shortDate(key: string): string {
  const [, month, day] = key.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}
