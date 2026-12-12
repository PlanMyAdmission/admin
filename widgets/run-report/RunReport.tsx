import type { ToolRunDetail } from '@/entities/tool-run';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { EssayReport } from './EssayReport';
import { MatchReport } from './MatchReport';

export function RunReport({ run }: { run: ToolRunDetail }) {
  if (run.status === 'expired') {
    return (
      <EmptyState
        title="This result has been deleted"
        description="Documents and results are kept for 90 days."
      />
    );
  }
  if (run.status === 'failed') {
    return (
      <EmptyState
        title="This one did not finish"
        description="The student saw an error and could try again."
      />
    );
  }
  if (!run.input || !run.result) {
    return <EmptyState title="Still running" description="Check back soon." />;
  }
  return run.tool === 'essay_review' ? (
    <EssayReport run={run} input={run.input} result={run.result} />
  ) : (
    <MatchReport run={run} input={run.input} result={run.result} />
  );
}
