import { Band } from '@/shared/ui/layout/Band';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';

const LINES = ['60%', '80%', '45%', '70%'];

export function LeadLoading() {
  return (
    <Band>
      {LINES.map((width) => (
        <SkeletonText key={width} width={width} size="body" />
      ))}
    </Band>
  );
}
