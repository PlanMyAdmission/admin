import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import listPage from '@/shared/ui/layout/list-page.module.css';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { RUN_COLUMNS } from '../model/columns';

export function ResultsLoading() {
  return (
    <>
      <SiteHeader title="AI results" />
      <PageBody flush>
        <div className={listPage.page}>
          <TableRowsSkeleton columns={RUN_COLUMNS} />
        </div>
      </PageBody>
    </>
  );
}
