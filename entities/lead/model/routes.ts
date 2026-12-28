export const LEADS_HREF = '/leads';
export const FOLLOW_UPS_SEGMENT = 'follow-ups';
export const FOLLOW_UPS_HREF = `${LEADS_HREF}/${FOLLOW_UPS_SEGMENT}`;
export const NO_NEXT_STEP_SEGMENT = 'no-next-step';
export const ALL_LEADS_SEGMENT = 'all';

export const NO_COUNSELLOR = 'none';

export function leadHref(leadId: string): string {
  return `${LEADS_HREF}/${leadId}`;
}
