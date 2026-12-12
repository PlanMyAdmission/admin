import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import listPage from '@/shared/ui/layout/list-page.module.css';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { TEAM_COLUMNS } from '../model/columns';

export function TeamLoading() {
  return (
    <>
      <SiteHeader title="Team" />
      <PageBody flush>
        <div className={listPage.page}>
          <TableRowsSkeleton columns={TEAM_COLUMNS} rows={4} />
        </div>
      </PageBody>
    </>
  );
}
