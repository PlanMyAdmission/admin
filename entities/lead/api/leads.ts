import 'server-only';

import { cache } from 'react';

import { cursorQuery } from '@/shared/api/cursor';
import { callAsViewer, findAsViewer } from '@/shared/api/session-call';
import {
  LEADS_PATH,
  leadPath,
  type LeadDetail,
  type LeadPage,
  type LeadStats,
} from '../model/lead';

export function listLeads(
  params: Record<string, string>,
  limit?: number,
): Promise<LeadPage> {
  return callAsViewer<LeadPage>(
    `${LEADS_PATH}${cursorQuery({ limit, params })}`,
  );
}

export const getLead = cache((leadId: string) =>
  findAsViewer<LeadDetail>(leadPath(leadId)),
);

export function getLeadStats(days: number): Promise<LeadStats> {
  return callAsViewer<LeadStats>(`${LEADS_PATH}/stats?days=${days}`);
}
