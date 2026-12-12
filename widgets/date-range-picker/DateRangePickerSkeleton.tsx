import { CalendarDays } from 'lucide-react';

import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import styles from './DateRangePicker.module.css';

export function DateRangePickerSkeleton() {
  return (
    <span className={styles.trigger} aria-hidden="true">
      <CalendarDays aria-hidden="true" />
      <SkeletonText width="7rem" size="meta" />
    </span>
  );
}
