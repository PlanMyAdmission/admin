import { Badge } from '@/shared/ui/status/Badge';
import { RUN_STATUS_LABELS, type RunStatus } from '../model/tool-run';

const TONES = {
  ready: 'success',
  running: 'accent',
  failed: 'danger',
  expired: 'neutral',
} as const;

export function RunStatusBadge({ status }: { status: RunStatus }) {
  return <Badge tone={TONES[status]}>{RUN_STATUS_LABELS[status]}</Badge>;
}
