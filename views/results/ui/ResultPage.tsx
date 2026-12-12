import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { leadHref } from '@/entities/lead';
import { RESULTS_HREF, RunStatusBadge } from '@/entities/tool-run';
import { getRun } from '@/entities/tool-run/server';
import { requireVerifiedViewer } from '@/shared/session';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { RunReport } from '@/widgets/run-report';
import styles from './results.module.css';

export async function ResultPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  await requireVerifiedViewer();
  const run = await getRun((await params).runId);
  if (!run) notFound();

  return (
    <>
      <SiteHeader
        title={
          <span className={styles.title}>
            <Link
              className={styles.back}
              href={RESULTS_HREF}
              aria-label="Back to AI results"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </Link>
            <span className={styles.name}>{run.title}</span>
            <RunStatusBadge status={run.status} />
          </span>
        }
        actions={
          run.lead_id && (
            <PanelButton size="small" href={leadHref(run.lead_id)}>
              View lead
            </PanelButton>
          )
        }
      />
      <PageBody flush>
        <RunReport run={run} />
      </PageBody>
    </>
  );
}
