import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  type LeadEvent,
  type LeadSource,
  type LeadStatus,
} from '@/entities/lead';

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
): { who: string; what: string } {
  const who = event.actor_id
    ? (staff[event.actor_id] ?? 'Former staff')
    : leadName;

  switch (event.type) {
    case 'note':
      return { who, what: 'added a note' };
    case 'status':
      return {
        who,
        what: `changed the status from ${statusLabel(event.meta.from)} to ${statusLabel(event.meta.to)}`,
      };
    case 'assigned': {
      const { to } = event.meta;
      if (!to) return { who, what: 'removed the counsellor' };
      return {
        who,
        what:
          to === event.actor_id
            ? 'took this lead'
            : `gave this lead to ${staff[to] ?? 'former staff'}`,
      };
    }
    case 'captured': {
      const source = event.meta.source as LeadSource;
      return { who, what: CAPTURED[source] ?? LEAD_SOURCE_LABELS[source] };
    }
  }
}
