import type { TableColumn } from '@/shared/ui/data/DataTable';

export const LEAD_COLUMNS: readonly TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'plan', label: 'Plans', width: '29%', drop: 'narrow' },
  { key: 'status', label: 'Stage', width: '9.75rem', drop: 'narrow' },
  { key: 'counsellor', label: 'Counsellor', width: '8.25rem', drop: 'medium' },
  { key: 'arrived', label: 'Arrived', width: '7rem', drop: 'medium' },
  { key: 'next', label: 'Next step', width: '10.75rem' },
];
