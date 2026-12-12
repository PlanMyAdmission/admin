import { getRun, listRuns } from '@/entities/tool-run/server';
import { RunStatusBadge } from '@/entities/tool-run';
import { DateTime } from '@/shared/ui/data/DateTime';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { RunReport } from '@/widgets/run-report';
import { findLead } from '../model/find-lead';
import styles from './lead-detail.module.css';

export async function LeadResultsPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const lead = await findLead(params);
  const { runs } = await listRuns({ lead_id: lead.id });
  const details = await Promise.all(runs.map((run) => getRun(run.id)));
  const found = details.filter((run) => run !== null);

  if (found.length === 0) {
    return (
      <EmptyState
        title="No AI results"
        description="Document reviews and university matches this person makes on the website appear here."
      />
    );
  }

  return found.map((run) => (
    <section key={run.id} id={run.id} className={styles.result}>
      <header className={styles.resultHead}>
        <h2>{run.title}</h2>
        <RunStatusBadge status={run.status} />
        <span className={styles.when}>
          <DateTime value={run.created_at} withTime />
        </span>
      </header>
      <RunReport run={run} />
    </section>
  ));
}
