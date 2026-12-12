import type { ReactNode } from 'react';

import { Skeleton } from '../status/Skeleton';
import { SkeletonText } from '../status/SkeletonText';
import styles from './Meter.module.css';

type MeterTone = 'accent' | 'positive' | 'neutral' | 'negative';

export function MeterList({ children }: { children: ReactNode }) {
  return <div className={styles.list}>{children}</div>;
}

export function Meter({
  label,
  share,
  value,
  detail,
  tone = 'accent',
  faint,
}: {
  label: string;
  share: number;
  value: ReactNode;
  detail?: ReactNode;
  tone?: MeterTone;
  faint?: boolean;
}) {
  const width = Math.max(0, Math.min(1, share)) * 100;

  return (
    <div className={styles.meter} data-faint={faint || undefined}>
      <span className={styles.name} title={label}>
        {label}
      </span>
      <span className={styles.track}>
        <span
          className={styles.fill}
          data-tone={tone}
          style={{ width: `${width}%` }}
        />
      </span>
      <span className={styles.value}>{value}</span>
      <span className={styles.detail}>{detail}</span>
    </div>
  );
}

export function MeterListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className={styles.list} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={styles.meter}>
          <SkeletonText width="6rem" size="small" />
          <Skeleton height="0.375rem" radius="var(--radius-round)" />
          <SkeletonText width="3rem" size="meta" />
          <span />
        </div>
      ))}
    </div>
  );
}
