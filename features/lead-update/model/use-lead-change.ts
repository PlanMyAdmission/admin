'use client';

import { leadPath, type LeadStatus } from '@/entities/lead';
import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { whenInText } from '@/shared/lib/calendar';
import { showToast } from '@/shared/lib/toast';
import { useDisplayTimeZone } from '@/shared/lib/use-clock';
import { useWrite } from '@/shared/lib/use-write';
import { followUpIn, retryLater } from './follow-up';

export type LeadChange = {
  status?: LeadStatus;
  lost_reason?: string;
  assigned_to?: string | null;
  follow_up_at?: string | null;
};

export type Outcome = 'talked' | 'no_answer' | 'later';

const FAILED = 'Could not save that change. Please retry.';
const UNDO_FAILED = 'Could not undo that. Please retry.';

const send = <T>(path: string, method: string, body?: object) =>
  apiFetch<T>(`/api/main${path}`, {
    method,
    body: body && JSON.stringify(body),
  });

export function useLeadChange(leadId: string) {
  const { pending, error, run, touch } = useWrite();
  const timeZone = useDisplayTimeZone();
  const path = leadPath(leadId);

  const when = (at: string) => whenInText(new Date(at), Date.now(), timeZone);

  async function undo(eventId: string) {
    const result = await run(async () => {
      try {
        await send(`${path}/events/${eventId}`, 'DELETE');
      } catch (cause) {
        showToast(isApiError(cause) ? cause.message : UNDO_FAILED);
        throw cause;
      }
    }, UNDO_FAILED);
    if (!result.ok) touch();
  }

  async function save(
    call: () => Promise<string | null>,
    message: string,
  ): Promise<boolean> {
    const result = await run(call, FAILED);
    if (!result.ok) return false;
    const eventId = result.value;
    showToast(message, eventId ? () => void undo(eventId) : undefined);
    return true;
  }

  return {
    pending,
    error,
    touch,
    update: (change: LeadChange, message: string) =>
      save(async () => {
        const { event_id } = await send<{ event_id: string | null }>(
          path,
          'PATCH',
          change,
        );
        return event_id;
      }, message),
    note: (body: string, days: number | null) => {
      const follow_up_at =
        days === null ? undefined : followUpIn(days, timeZone);
      return save(
        async () => {
          const event = await send<{ id: string }>(`${path}/notes`, 'POST', {
            body: body || undefined,
            follow_up_at,
          });
          return event.id;
        },
        follow_up_at
          ? `Saved. Follow-up ${when(follow_up_at)}.`
          : 'Note saved.',
      );
    },
    call: (outcome: Outcome, leadName: string) => {
      const follow_up_at = {
        talked: () => undefined,
        no_answer: () => retryLater(timeZone),
        later: () => followUpIn(1, timeZone),
      }[outcome]();
      return save(
        async () => {
          const event = await send<{ id: string }>(`${path}/calls`, 'POST', {
            outcome,
            follow_up_at,
          });
          return event.id;
        },
        follow_up_at
          ? `Next call ${when(follow_up_at)}.`
          : `${leadName} marked as called.`,
      );
    },
  };
}
