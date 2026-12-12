import type { Metadata } from 'next';

import { getRun } from '@/entities/tool-run/server';
import { NOINDEX } from '@/shared/lib/seo';

export async function resultMetadata({
  params,
}: {
  params: Promise<{ runId: string }>;
}): Promise<Metadata> {
  const run = await getRun((await params).runId);
  return { title: run?.title ?? 'AI result', ...NOINDEX };
}
