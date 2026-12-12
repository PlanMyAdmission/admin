import { StatRow, StatSkeleton } from '@/shared/ui/data/Stat';
import { Band } from '@/shared/ui/layout/Band';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { LeadTableSkeleton } from '@/widgets/lead-table';

export function OverviewLoading() {
  return (
    <>
      <SiteHeader title="Overview" />
      <PageBody flush>
        <StatRow>
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
        </StatRow>
        <Band>
          <LeadTableSkeleton rows={5} />
        </Band>
      </PageBody>
    </>
  );
}
