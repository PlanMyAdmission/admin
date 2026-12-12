import type { ReactNode } from 'react';

import styles from './AuthStatus.module.css';

type StatusTone = 'ok' | 'warn' | 'danger' | 'wait';

const GLYPH: Record<StatusTone, ReactNode> = {
  ok: '✓',
  warn: '!',
  danger: '!',
  wait: <span className={styles.spinner} />,
};

export function StatusBadge({ tone }: { tone: StatusTone }) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`} aria-hidden="true">
      {GLYPH[tone]}
    </span>
  );
}

export function StatusCode({ code }: { code: string }) {
  return <span className={styles.code}>{code}</span>;
}

export function StatusActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}

export function StatusNote({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}
