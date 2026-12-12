import listPage from '@/shared/ui/layout/list-page.module.css';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { LeadTableSkeleton } from '@/widgets/lead-table';

export function LeadsLoading() {
  return (
    <>
      <SiteHeader title="Leads" />
      <PageBody flush>
        <div className={listPage.page}>
          <LeadTableSkeleton />
        </div>
      </PageBody>
    </>
  );
}
