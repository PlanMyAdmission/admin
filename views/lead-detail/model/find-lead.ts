import { notFound } from 'next/navigation';

import { getLead } from '@/entities/lead/server';
import { requireVerifiedViewer } from '@/shared/session';

export async function findLead(params: Promise<{ leadId: string }>) {
  await requireVerifiedViewer();
  const lead = await getLead((await params).leadId);
  if (!lead) notFound();
  return lead;
}
