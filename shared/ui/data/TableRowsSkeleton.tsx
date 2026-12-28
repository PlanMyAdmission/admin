import { SkeletonText } from '../status/SkeletonText';
import { DataTable, columnClass, type TableColumn } from './DataTable';

export function TableRowsSkeleton({
  columns,
  rows = 8,
  detail,
}: {
  columns: readonly TableColumn[];
  rows?: number;
  detail?: boolean;
}) {
  return (
    <div aria-busy="true">
      <DataTable columns={columns}>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row}>
              {columns.map((column, index) => (
                <td key={column.key} className={columnClass(column)}>
                  <SkeletonText width={index ? '4rem' : '9rem'} size="small" />
                  {detail && index < 2 && (
                    <SkeletonText width="6rem" size="small" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  );
}
