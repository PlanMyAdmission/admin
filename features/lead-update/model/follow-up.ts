import {
  addDays,
  calendarDay,
  startOfDay,
  zonedTime,
} from '@/shared/lib/calendar';

const HOUR_MS = 3_600_000;
const HALF_HOUR_MS = HOUR_MS / 2;
const MORNING = 10;
const RETRY_HOURS = 3;
const LAST_RETRY_HOUR = 18;

export const FOLLOW_UP_CHOICES = [
  { value: '1', label: 'Tomorrow, 10:00' },
  { value: '3', label: 'In 3 days' },
  { value: '7', label: 'Next week' },
] as const;

export function followUpIn(days: number, timeZone: string): string {
  const day = addDays(calendarDay(new Date(), timeZone), days);
  return new Date(
    startOfDay(day, timeZone).getTime() + MORNING * HOUR_MS,
  ).toISOString();
}

export function retryLater(timeZone: string): string {
  const now = new Date();
  const { hour } = zonedTime(now, timeZone);
  if (hour + RETRY_HOURS < MORNING) return followUpIn(0, timeZone);
  if (hour + RETRY_HOURS >= LAST_RETRY_HOUR) return followUpIn(1, timeZone);
  const later = now.getTime() + RETRY_HOURS * HOUR_MS;
  return new Date(
    Math.round(later / HALF_HOUR_MS) * HALF_HOUR_MS,
  ).toISOString();
}
