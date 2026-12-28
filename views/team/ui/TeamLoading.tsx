import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { TEAM_COLUMNS } from '../model/columns';

export function TeamLoading() {
  return (
    <>
      <SiteHeader title="Team" />
      <PageBody flush>
        <TableRowsSkeleton columns={TEAM_COLUMNS} rows={4} />
      </PageBody>
    </>
  );
}
