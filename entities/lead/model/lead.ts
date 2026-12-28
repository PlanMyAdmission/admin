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

export const LOST_REASON_LABELS: Record<string, string> = {
  stopped_replying: 'Stopped replying',
  budget_too_low: 'Budget too low',
  chose_another_consultant: 'Chose another consultant',
  postponed_plans: 'Postponed plans',
  marks_too_low: 'Marks too low',
  other: 'Other',
};

export function lostReasonLabel(reason: string | null): string {
  if (!reason) return 'No reason given';
  return LOST_REASON_LABELS[reason] ?? reason;
}

export const LEAD_VIEWS = ['to_call', 'follow_ups', 'no_next_step'] as const;

export type LeadView = (typeof LEAD_VIEWS)[number];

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
  follow_up_at: string | null;
  first_contacted_at: string | null;
  last_seen_at: string;
  created_at: string;
};

export type LeadEvent = {
  id: string;
  actor_id: string | null;
  type: 'captured' | 'note' | 'status' | 'assigned' | 'call' | 'follow_up';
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

export type LeadFigures = {
  total: number;
  median_minutes_to_contact: number | null;
  booked: number;
  enrolled: number;
};

export type LeadStats = LeadFigures & {
  days: number;
  previous: LeadFigures;
  series: (LeadFigures & { from: string; to: string })[];
  by_status: Partial<Record<LeadStatus, number>>;
  by_source: Partial<Record<LeadSource, number>>;
};

export type CounsellorQueue = {
  assigned_to: string | null;
  to_call: number;
  overdue: number;
  open: number;
};

export type LeadQueue = {
  to_call: number;
  follow_ups_due: number;
  no_next_step: number;
  counsellors: CounsellorQueue[];
};

export type ReportRow = LeadFigures & { key: string | null; called: number };

export type LeadReport = {
  by_source: ReportRow[];
  by_country: ReportRow[];
  by_counsellor: ReportRow[];
  lost_reasons: { key: string | null; count: number }[];
};

export const LEADS_PATH = '/lead';

export function leadPath(leadId: string): string {
  return `${LEADS_PATH}/${leadId}`;
}

export function studyLevelLabel(level: string | null): string | null {
  return level ? (STUDY_LEVEL_LABELS[level] ?? level) : null;
}

export function studyPlan(lead: Lead): string {
  return [lead.country, lead.topic, lead.intake].filter(Boolean).join(', ');
}

export function isClosed({ status }: Pick<Lead, 'status'>): boolean {
  return status === 'enrolled' || status === 'lost';
}
