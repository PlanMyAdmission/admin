import type { ReactNode } from 'react';

import { TableCaption } from './TableCaption';
import styles from './data-table.module.css';

export type TableColumnType =
  'name' | 'number' | 'date' | 'code' | 'label' | 'status' | 'text' | 'link';

export type TableColumn = {
  key: string;
  label: string;
  type: TableColumnType;
  title?: string;
  icon?: ReactNode;
};

const WIDTHS: Record<Exclude<TableColumnType, 'name'>, string> = {
  number: '7.5rem',
  date: '11rem',
  code: '10.5rem',
  label: '9rem',
  status: '7.5rem',
  text: '14rem',
  link: '7.5rem',
};

const NAME_MIN_WIDTH = '12rem';
const HEADER_INSET = '2rem';

function widthOf({ type, label }: TableColumn): string | null {
  if (type === 'name') return null;
  return `max(${WIDTHS[type]}, calc(${label.length}ch + ${HEADER_INSET}))`;
}

export function DataTable({
  columns,
  caption,
  children,
}: {
  columns: readonly TableColumn[];
  caption?: string;
  children: ReactNode;
}) {
  const widths = columns.map(widthOf);
  const fixed = widths.filter((width) => width !== null);
  const minWidth = `calc(${[
    ...(fixed.length < widths.length ? [NAME_MIN_WIDTH] : []),
    ...fixed,
  ].join(' + ')})`;

  return (
    <table className={styles.table} style={{ minWidth }}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <colgroup>
        {columns.map((column, index) => (
          <col
            key={column.key}
            style={widths[index] ? { width: widths[index] } : undefined}
          />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={column.type === 'number' ? styles.num : undefined}
              title={column.title}
            >
              {column.icon ? (
                <span className={styles.iconLabel}>
                  {column.label}
                  {column.icon}
                </span>
              ) : (
                column.label
              )}
            </th>
          ))}
        </tr>
      </thead>
      {children}
    </table>
  );
}
