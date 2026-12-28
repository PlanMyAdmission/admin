import 'server-only';

import { cache } from 'react';

import { cursorQuery } from '@/shared/api/cursor';
import { callAsViewer, findAsViewer } from '@/shared/api/session-call';
import { startOfTomorrow } from '@/shared/lib/calendar';
import { requestClock, requestTimeZone } from '@/shared/lib/request-clock';
import { requireVerifiedViewer } from '@/shared/session';
import {
  LEADS_PATH,
  leadPath,
  type LeadDetail,
  type LeadPage,
  type LeadQueue,
  type LeadReport,
  type LeadStats,
} from '../model/lead';

const ownOnly = async () =>
  (await requireVerifiedViewer()).role === 'admin' ? undefined : 'true';

export async function listLeads(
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

export const getLeadQueue = cache(async (): Promise<LeadQueue> => {
  const [{ now }, timeZone, mine] = await Promise.all([
    requestClock(),
    requestTimeZone(),
    ownOnly(),
  ]);
  const due_before = startOfTomorrow(new Date(now), timeZone).toISOString();
  return callAsViewer<LeadQueue>(
    `${LEADS_PATH}/queue${cursorQuery({ params: { due_before, mine } })}`,
  );
});

export async function getLeadStats(
  days: number,
  bucket_days: number,
): Promise<LeadStats> {
  const [time_zone, mine] = await Promise.all([requestTimeZone(), ownOnly()]);
  return callAsViewer<LeadStats>(
    `${LEADS_PATH}/stats${cursorQuery({ params: { days, bucket_days, time_zone, mine } })}`,
  );
}

export const listLeadCountries = cache(async (): Promise<string[]> => {
  const { countries } = await callAsViewer<{ countries: string[] }>(
    `${LEADS_PATH}/countries`,
  );
  return countries;
});

export async function getLeadReport(days: number): Promise<LeadReport> {
  const time_zone = await requestTimeZone();
  return callAsViewer<LeadReport>(
    `${LEADS_PATH}/report${cursorQuery({ params: { days, time_zone } })}`,
  );
}
