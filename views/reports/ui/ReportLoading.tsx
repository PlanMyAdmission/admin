import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import { reachColumns } from '../model/report';
import styles from './reports.module.css';

export function ReportLoading() {
  return (
    <div className={styles.section}>
      <div className={styles.heading}>
        <SkeletonText width="18rem" />
        <SkeletonText width="26rem" size="small" />
      </div>
      <TableRowsSkeleton columns={reachColumns('Name')} rows={5} />
    </div>
  );
}
