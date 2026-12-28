import type { TableColumn } from '@/shared/ui/data/DataTable';

export const RUN_COLUMNS: readonly TableColumn[] = [
  { key: 'title', label: 'Result' },
  { key: 'person', label: 'Person', width: '30%' },
  { key: 'outcome', label: 'Outcome', width: '7rem' },
  { key: 'made', label: 'Made', width: '10.75rem', drop: 'narrow' },
];
