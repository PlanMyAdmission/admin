import type { Lead } from '@/entities/lead';
import { addDays, calendarDay } from '@/shared/lib/calendar';

const WEEK = 7;

export function followUpGroup(
  lead: Lead,
  now: number,
  timeZone: string,
): string | null {
  if (!lead.follow_up_at) return null;
  const at = new Date(lead.follow_up_at);
  if (at.getTime() < now) return 'Overdue';

  const today = calendarDay(new Date(now), timeZone);
  const day = calendarDay(at, timeZone);
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  if (day < addDays(today, WEEK)) return 'In the next 7 days';
  return 'Later';
}
