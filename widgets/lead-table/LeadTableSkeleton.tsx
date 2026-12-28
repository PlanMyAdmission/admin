import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import { LEAD_COLUMNS } from './columns';

export function LeadTableSkeleton() {
  return <TableRowsSkeleton columns={LEAD_COLUMNS} detail />;
}
