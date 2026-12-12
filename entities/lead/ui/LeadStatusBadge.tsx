import { Badge } from '@/shared/ui/status/Badge';
import { LEAD_STATUS_LABELS, type LeadStatus } from '../model/lead';

const TONES = {
  new: 'danger',
  contacted: 'accent',
  qualified: 'accent',
  counselling_booked: 'warning',
  enrolled: 'success',
  lost: 'neutral',
} as const;

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <Badge tone={TONES[status]}>{LEAD_STATUS_LABELS[status]}</Badge>;
}
