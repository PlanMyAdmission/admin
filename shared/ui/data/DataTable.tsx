import type { CSSProperties, ReactNode } from 'react';

import { TableCaption } from './TableCaption';
import styles from './data-table.module.css';

export type TableColumn = {
  key: string;
  label: string;
  width?: string;
  narrowWidth?: string;
  numeric?: boolean;
  drop?: 'medium' | 'narrow';
};

export function columnClass({ numeric, drop }: TableColumn): string {
  return [numeric && styles.num, drop && styles[drop]]
    .filter(Boolean)
    .join(' ');
}

function columnWidth({ width, narrowWidth }: TableColumn): CSSProperties {
  return {
    '--column-width': width,
    '--column-width-narrow': narrowWidth,
  } as CSSProperties;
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
  return (
    <table className={styles.table}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <colgroup>
        {columns.map((column) => (
          <col
            key={column.key}
            className={column.drop && styles[column.drop]}
            style={columnWidth(column)}
          />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} scope="col" className={columnClass(column)}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      {children}
    </table>
  );
}
