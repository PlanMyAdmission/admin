import { Skeleton } from '@/shared/ui/status/Skeleton';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import type { SeriesSize } from './SeriesChart';
import styles from './SeriesChart.module.css';

export function SeriesChartSkeleton({
  series = 2,
  size = 'regular',
}: {
  series?: number;
  size?: SeriesSize;
}) {
  return (
    <div className={styles.wrap} aria-hidden="true">
      {series > 1 && (
        <ul className={styles.legend}>
          {Array.from({ length: series }, (_, index) => (
            <li key={index}>
              <SkeletonText width="6rem" size="meta" />
            </li>
          ))}
        </ul>
      )}
      <div className={styles.chart} data-size={size}>
        <Skeleton height="100%" radius="var(--radius-panel)" />
      </div>
    </div>
  );
}
