import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  lostReasonLabel,
  type LeadEvent,
  type LeadSource,
  type LeadStatus,
} from '@/entities/lead';
import { runOutcome, type ToolRun } from '@/entities/tool-run';

export type HistoryEntry = {
  id: string;
  type: LeadEvent['type'] | 'result';
  at: string;
  who: string;
  what: string;
  body?: string | null;
};

const CAPTURED: Record<LeadSource, string> = {
  plan_form: 'asked for a study plan',
  contact_form: 'asked for a callback',
  essay_review: 'asked for a full document review',
  university_match: 'asked for a full university shortlist',
  chatbot: 'shared their details with the chatbot',
};

const statusLabel = (value: string | null | undefined) =>
  LEAD_STATUS_LABELS[value as LeadStatus] ?? value;

export function describeEvent(
  event: LeadEvent,
  leadName: string,
  staff: Record<string, string>,
  when: (at: string) => string,
): HistoryEntry {
  const { meta } = event;
  const entry = {
    id: event.id,
    type: event.type,
    at: event.created_at,
    who: event.actor_id ? (staff[event.actor_id] ?? 'Former staff') : leadName,
    body: event.body,
  };
  const next = meta.follow_up_at;

  switch (event.type) {
    case 'note':
      return {
        ...entry,
        what: next
          ? `added a note and set a follow-up for ${when(next)}`
          : 'added a note',
      };
    case 'status':
      return {
        ...entry,
        what: `changed the stage from ${statusLabel(meta.from)} to ${statusLabel(meta.to)}`,
        body: event.body && lostReasonLabel(event.body),
      };
    case 'assigned':
      if (!meta.to) return { ...entry, what: 'removed the counsellor' };
      return {
        ...entry,
        what:
          meta.to === event.actor_id
            ? 'took this lead'
            : `gave this lead to ${staff[meta.to] ?? 'former staff'}`,
      };
    case 'call':
      if (meta.outcome === 'talked')
        return { ...entry, what: 'talked on the phone' };
      return {
        ...entry,
        what: `${meta.outcome === 'no_answer' ? 'called, no answer' : 'put off the call'}${next ? `. Next call ${when(next)}` : ''}`,
      };
    case 'follow_up':
      return {
        ...entry,
        what: meta.to
          ? `set a follow-up for ${when(meta.to)}`
          : 'finished the follow-up',
      };
    case 'captured': {
      const source = meta.source as LeadSource;
      return {
        ...entry,
        what: CAPTURED[source] ?? LEAD_SOURCE_LABELS[source],
      };
    }
  }
}

export function describeRun(run: ToolRun): HistoryEntry {
  return {
    id: run.id,
    type: 'result',
    at: run.created_at,
    who: run.title,
    what: `on the website: ${runOutcome(run)}`,
  };
}
