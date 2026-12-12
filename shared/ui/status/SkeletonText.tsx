import styles from './SkeletonText.module.css';
import { Skeleton } from './Skeleton';

type SkeletonTextSize = 'meta' | 'small' | 'body' | 'heading';

export function SkeletonText({
  width,
  size = 'body',
}: {
  width: string;
  size?: SkeletonTextSize;
}) {
  return (
    <span className={`${styles.text} ${styles[size]}`}>
      <Skeleton width={width} height="calc(var(--skeleton-font) * 0.8)" />
    </span>
  );
}
