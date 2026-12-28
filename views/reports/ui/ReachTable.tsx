import type { ReportRow } from '@/entities/lead';
import { DataTable, columnClass } from '@/shared/ui/data/DataTable';
import { NoValue } from '@/shared/ui/status/NoValue';
import { percent, reachColumns } from '../model/report';

export function ReachTable({
  first,
  rows,
  name,
}: {
  first: string;
  rows: ReportRow[];
  name: (key: string | null) => string;
}) {
  const columns = reachColumns(first);
  const cells = (row: ReportRow) => [
    row.total,
    row.called,
    row.booked,
    percent(row) ?? <NoValue key="rate" />,
    row.enrolled,
  ];

  return (
    <DataTable columns={columns}>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <th scope="row">{name(row.key)}</th>
            {cells(row).map((cell, index) => (
              <td
                key={columns[index + 1].key}
                className={columnClass(columns[index + 1])}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}
