import type { Tool } from '@/entities/tool-run';
import { listRuns } from '@/entities/tool-run/server';
import { requireVerifiedViewer } from '@/shared/session';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { RunTable } from './RunTable';

async function ResultsPage({ tool }: { tool?: Tool }) {
  await requireVerifiedViewer();
  const params: Record<string, string> = tool ? { tool } : {};
  const page = await listRuns(params);

  if (page.runs.length === 0) {
    return (
      <EmptyState
        title="No AI results yet"
        description="Document reviews and university matches people make on the website appear here."
      />
    );
  }

  return <RunTable first={page} params={params} />;
}

export function AllResultsPage() {
  return <ResultsPage />;
}

export function DocumentReviewsPage() {
  return <ResultsPage tool="essay_review" />;
}

export function UniversityMatchesPage() {
  return <ResultsPage tool="university_match" />;
}
