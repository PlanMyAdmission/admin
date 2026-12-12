import type { TableColumn } from '@/shared/ui/data/DataTable';

export const LEAD_COLUMNS: readonly TableColumn[] = [
  { key: 'name', label: 'Name', type: 'name' },
  { key: 'plan', label: 'Wants to study', type: 'text' },
  { key: 'status', label: 'Status', type: 'code' },
  { key: 'source', label: 'Came from', type: 'label' },
  { key: 'counsellor', label: 'Counsellor', type: 'label' },
  { key: 'arrived', label: 'Arrived', type: 'date' },
];
