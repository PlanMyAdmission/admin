import type { LeadQueue } from '@/entities/lead';
import { zonedTime } from '@/shared/lib/calendar';

export function queueSentence({ to_call, follow_ups_due }: LeadQueue): string {
  const waiting =
    to_call > 0 &&
    `${to_call} ${to_call === 1 ? 'person is' : 'people are'} waiting for a first call`;
  const due =
    follow_ups_due > 0 &&
    `${follow_ups_due} ${follow_ups_due === 1 ? 'follow-up is' : 'follow-ups are'} due`;
  const parts = [waiting, due].filter(Boolean);
  return parts.length > 0
    ? `${parts.join(', and ')}.`
    : 'Everyone has been called.';
}

export function greeting(
  firstName: string | null,
  now: number,
  timeZone: string,
): string {
  const { hour } = zonedTime(new Date(now), timeZone);
  const part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  return `Good ${part}${firstName ? `, ${firstName}` : ''}.`;
}
