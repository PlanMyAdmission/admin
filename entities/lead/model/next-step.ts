import { isClosed, type Lead } from './lead';

const HOUR_MS = 3_600_000;
const LATE_CALL_MS = 12 * HOUR_MS;

export type NextStep =
  | { kind: 'call'; late: boolean }
  | { kind: 'follow-up'; at: string; late: boolean }
  | { kind: 'none' }
  | { kind: 'closed' };

export function nextStep(lead: Lead, now: number): NextStep {
  if (isClosed(lead)) return { kind: 'closed' };
  if (lead.follow_up_at) {
    return {
      kind: 'follow-up',
      at: lead.follow_up_at,
      late: Date.parse(lead.follow_up_at) < now,
    };
  }
  if (lead.status === 'new') {
    return {
      kind: 'call',
      late: now - Date.parse(lead.created_at) > LATE_CALL_MS,
    };
  }
  return { kind: 'none' };
}
