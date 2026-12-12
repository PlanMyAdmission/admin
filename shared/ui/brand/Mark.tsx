import type { ReactNode } from 'react';

import styles from './Mark.module.css';

export type MarkSize = 'tiny' | 'small' | 'medium' | 'large';

export function Mark({
  children,
  size = 'small',
}: {
  children: ReactNode;
  size?: MarkSize;
}) {
  return (
    <span aria-hidden="true" className={`${styles.mark} ${styles[size]}`}>
      {children}
    </span>
  );
}
