import { SkeletonText } from '../status/SkeletonText';
import styles from './Bars.module.css';

export type Bar = { key: string; label: string; value: number; good?: boolean };

export function Bars({ items }: { items: readonly Bar[] }) {
  const largest = Math.max(1, ...items.map((item) => item.value));

  return (
    <ul className={styles.bars}>
      {items.map((item) => (
        <li key={item.key}>
          <span>{item.label}</span>
          <span
            className={styles.bar}
            data-good={item.good || undefined}
            style={{ width: `${(item.value / largest) * 100}%` }}
          />
          <span className={styles.value}>{item.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function BarsSkeleton({ labels }: { labels: readonly string[] }) {
  return (
    <ul className={styles.bars} aria-busy="true">
      {labels.map((label) => (
        <li key={label}>
          <span>{label}</span>
          <span />
          <SkeletonText width="1.5rem" size="small" />
        </li>
      ))}
    </ul>
  );
}
