import { TabsSkeleton } from '@/shared/ui/layout/Tabs';
import { SkeletonControl } from '@/shared/ui/status/SkeletonControl';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { LeadTableSkeleton } from '@/widgets/lead-table';
import styles from './leads.module.css';

export function LeadsLoading() {
  return (
    <>
      <SiteHeader title="Leads" />
      <PageBody flush>
        <TabsSkeleton label="Lead lists" placement="bar" tabs={4} />
        <div className={styles.filters}>
          <SkeletonControl width="20rem" />
        </div>
        <LeadTableSkeleton />
      </PageBody>
    </>
  );
}
