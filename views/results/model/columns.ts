import type { TableColumn } from '@/shared/ui/data/DataTable';

export const RUN_COLUMNS: readonly TableColumn[] = [
  { key: 'title', label: 'Result', type: 'name' },
  { key: 'tool', label: 'Tool', type: 'label' },
  { key: 'score', label: 'Score', type: 'status' },
  { key: 'status', label: 'State', type: 'status' },
  { key: 'lead', label: 'Lead', type: 'label' },
  { key: 'made', label: 'Made', type: 'date' },
];
