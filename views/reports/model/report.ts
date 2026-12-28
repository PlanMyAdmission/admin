import type { ReportRow } from '@/entities/lead';
import type { TableColumn } from '@/shared/ui/data/DataTable';

const ENOUGH_LEADS = 10;

const NUMBER_WIDTH = '14%';

const number = (
  key: string,
  label: string,
  drop?: TableColumn['drop'],
): TableColumn => ({
  key,
  label,
  width: NUMBER_WIDTH,
  narrowWidth: '18%',
  numeric: true,
  drop,
});

export const reachColumns = (first: string): readonly TableColumn[] => [
  { key: 'name', label: first },
  number('total', 'Leads'),
  number('called', 'Called', 'narrow'),
  number('booked', 'Booked'),
  number('rate', 'Rate'),
  number('enrolled', 'Enrolled', 'narrow'),
];

export const COUNSELLOR_COLUMNS: readonly TableColumn[] = [
  { key: 'name', label: 'Counsellor' },
  number('total', 'Leads', 'narrow'),
  {
    ...number('contact', 'Usual first call'),
    width: '18%',
    narrowWidth: '30%',
  },
  number('booked', 'Booked'),
  number('rate', 'Rate', 'narrow'),
  number('overdue', 'Overdue'),
];

export const bookedRate = ({ booked, total }: ReportRow) =>
  total > 0 ? booked / total : 0;

export const percent = (row: ReportRow) =>
  row.total > 0 ? `${Math.round(bookedRate(row) * 100)}%` : null;

export function bestSource(rows: ReportRow[]): ReportRow | null {
  const known = rows.filter(({ total }) => total >= ENOUGH_LEADS);
  if (known.length < 2) return null;
  const [best, next] = [...known].sort((a, b) => bookedRate(b) - bookedRate(a));
  return bookedRate(best) > bookedRate(next) ? best : null;
}
