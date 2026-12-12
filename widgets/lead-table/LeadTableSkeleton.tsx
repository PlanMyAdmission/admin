import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import { LEAD_COLUMNS } from './columns';

export function LeadTableSkeleton({ rows }: { rows?: number }) {
  return <TableRowsSkeleton columns={LEAD_COLUMNS} rows={rows} />;
}
