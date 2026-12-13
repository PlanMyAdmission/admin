import type { CursorPage } from '@/shared/api/cursor';

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'qualified',
  'counselling_booked',
  'enrolled',
  'lost',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  counselling_booked: 'Counselling booked',
  enrolled: 'Enrolled',
  lost: 'Lost',
};

export const LEAD_SOURCES = [
  'plan_form',
  'contact_form',
  'essay_review',
  'university_match',
  'chatbot',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  plan_form: 'Plan form',
  contact_form: 'Contact form',
  essay_review: 'Document review',
  university_match: 'University match',
  chatbot: 'Chatbot',
};

const STUDY_LEVEL_LABELS: Record<string, string> = {
  undergraduate: 'Undergraduate',
  postgraduate: 'Postgraduate',
  mba: 'MBA',
  phd: 'PhD',
  diploma: 'Diploma',
  other: 'Not sure yet',
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: LeadSource;
  source_page: string | null;
  study_level: string | null;
  country: string | null;
  intake: string | null;
  topic: string | null;
  status: LeadStatus;
  lost_reason: string | null;
  assigned_to: string | null;
  first_contacted_at: string | null;
  last_seen_at: string;
  created_at: string;
};

export type LeadEvent = {
  id: string;
  actor_id: string | null;
  type: 'captured' | 'note' | 'status' | 'assigned';
  body: string | null;
  meta: Record<string, string | null>;
  created_at: string;
};

export type LeadConsent = {
  purpose: 'contact' | 'marketing';
  granted: boolean;
  created_at: string;
};

export type LeadDetail = Lead & {
  events: LeadEvent[];
  consents: LeadConsent[];
};

export type LeadPage = CursorPage & { leads: Lead[] };

export type LeadStats = {
  days: number;
  total: number;
  last_24h: number;
  by_status: Partial<Record<LeadStatus, number>>;
  by_source: Partial<Record<LeadSource, number>>;
  median_minutes_to_contact: number | null;
};

export const LEADS_PATH = '/lead';

export function leadPath(leadId: string): string {
  return `${LEADS_PATH}/${leadId}`;
}

export function studyLevelLabel(level: string | null): string | null {
  return level ? (STUDY_LEVEL_LABELS[level] ?? level) : null;
}

export function studyPlan(lead: Lead): string | null {
  const parts = [studyLevelLabel(lead.study_level), lead.intake].filter(
    Boolean,
  );
  return parts.join(', ') || null;
}
