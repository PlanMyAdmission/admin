import { TableRowsSkeleton } from '@/shared/ui/data/TableRowsSkeleton';
import { RUN_COLUMNS } from '../model/columns';

export function ResultsLoading() {
  return <TableRowsSkeleton columns={RUN_COLUMNS} />;
}
