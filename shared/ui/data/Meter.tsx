import type { ReactNode } from 'react';

import styles from './Meter.module.css';

type MeterTone = 'positive' | 'neutral' | 'negative';

export function MeterList({ children }: { children: ReactNode }) {
  return <div className={styles.list}>{children}</div>;
}

export function Meter({
  label,
  share,
  value,
  tone,
}: {
  label: string;
  share: number;
  value: ReactNode;
  tone: MeterTone;
}) {
  const width = Math.max(0, Math.min(1, share)) * 100;

  return (
    <div className={styles.meter}>
      <span className={styles.name}>{label}</span>
      <span className={styles.value}>{value}</span>
      <span className={styles.track}>
        <span
          className={styles.fill}
          data-tone={tone}
          style={{ width: `${width}%` }}
        />
      </span>
    </div>
  );
}
