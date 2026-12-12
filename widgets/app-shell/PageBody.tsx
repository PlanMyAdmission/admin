import type { ReactNode } from 'react';

import styles from './AppShell.module.css';

export function PageBody({
  children,
  flush,
  layout,
}: {
  children: ReactNode;
  flush?: boolean;
  layout?: 'settings' | 'reading' | 'workspace';
}) {
  return (
    <div
      className={styles.body}
      data-flush={flush || undefined}
      data-layout={layout}
    >
      {children}
    </div>
  );
}
