import type { TableColumn } from '@/shared/ui/data/DataTable';

export const TEAM_COLUMNS: readonly TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email', drop: 'narrow' },
  { key: 'role', label: 'Role', width: '8rem' },
  {
    key: 'open',
    label: 'Open leads',
    width: '7rem',
    numeric: true,
    drop: 'narrow',
  },
  { key: 'manage', label: 'Manage', width: '7.5rem', numeric: true },
];
