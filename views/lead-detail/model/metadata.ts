import type { Metadata } from 'next';

import { getLead } from '@/entities/lead/server';
import { NOINDEX } from '@/shared/lib/seo';

export async function leadMetadata({
  params,
}: {
  params: Promise<{ leadId: string }>;
}): Promise<Metadata> {
  const lead = await getLead((await params).leadId);
  return { title: lead?.name ?? 'Lead', ...NOINDEX };
}
