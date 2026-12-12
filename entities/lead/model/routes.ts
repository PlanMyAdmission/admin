export const LEADS_HREF = '/leads';

export function leadHref(leadId: string): string {
  return `${LEADS_HREF}/${leadId}`;
}
