import { notFound } from 'next/navigation';

import { leadHref } from '@/entities/lead';
import { RESULTS_HREF, runOutcome } from '@/entities/tool-run';
import { getRun } from '@/entities/tool-run/server';
import { requireVerifiedViewer } from '@/shared/session';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { RunReport } from '@/widgets/run-report';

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
        back={{ href: RESULTS_HREF, label: 'Back to AI results' }}
        title={run.title}
        note={runOutcome(run)}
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
