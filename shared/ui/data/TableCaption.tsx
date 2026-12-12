import type { ReactNode } from 'react';

import styles from './TableCaption.module.css';

export function TableCaption({ children }: { children: ReactNode }) {
  return <caption className={styles.caption}>{children}</caption>;
}
