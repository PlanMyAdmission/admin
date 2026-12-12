import { SkeletonText } from '../status/SkeletonText';
import { DataTable, type TableColumn } from './DataTable';
import styles from './data-table.module.css';

export function TableRowsSkeleton({
  columns,
  rows = 8,
}: {
  columns: readonly TableColumn[];
  rows?: number;
}) {
  return (
    <div className={styles.scroller} aria-busy="true">
      <DataTable columns={columns}>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row}>
              {columns.map((column) => (
                <td key={column.key}>
                  <SkeletonText width="70%" size="body" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  );
}
