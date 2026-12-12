import type { TableColumn } from '@/shared/ui/data/DataTable';

export const TEAM_COLUMNS: readonly TableColumn[] = [
  { key: 'person', label: 'Person', type: 'name' },
  { key: 'role', label: 'Role', type: 'label' },
  { key: 'state', label: 'State', type: 'status' },
  { key: 'active', label: 'Last active', type: 'date' },
  { key: 'change', label: 'Change', type: 'link' },
];
