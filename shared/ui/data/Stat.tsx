import type { ReactNode } from 'react';
import { useFormatter } from 'next-intl';

import { formatDelta, type DeltaKind } from '@/shared/lib/format';
import { SkeletonText } from '../status/SkeletonText';
import styles from './Stat.module.css';

export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div className={styles.rowShell}>
      <div className={styles.row}>{children}</div>
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className={styles.stat}>
      <SkeletonText width="4rem" size="meta" />
      <span className={styles.value}>
        <SkeletonText width="5rem" size="heading" />
      </span>
    </div>
  );
}

export function Stat({
  label,
  value,
  suffix,
  delta,
  deltaKind = 'change',
  deltaLabel = 'vs previous',
  note,
}: {
  label: ReactNode;
  value: ReactNode;
  suffix?: string;
  delta?: number | null;
  deltaKind?: DeltaKind;
  deltaLabel?: string;
  note?: string;
}) {
  const formatter = useFormatter();

  return (
    <div className={styles.stat}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>
        {value}
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </span>
      {delta != null ? (
        <span className={styles.delta}>
          {formatDelta(formatter, delta, deltaKind)}
          {deltaLabel && (
            <span className={styles.deltaLabel}>{deltaLabel}</span>
          )}
        </span>
      ) : (
        note && <span className={styles.delta}>{note}</span>
      )}
    </div>
  );
}
