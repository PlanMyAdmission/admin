import type { ReactNode } from 'react';

import styles from './Split.module.css';

export function Split({
  children,
  aside,
  asideFirst,
}: {
  children: ReactNode;
  aside: ReactNode;
  asideFirst?: boolean;
}) {
  return (
    <div className={styles.split} data-aside-first={asideFirst || undefined}>
      <div className={styles.main}>{children}</div>
      <aside className={styles.aside}>
        <div className={styles.pinned}>{aside}</div>
      </aside>
    </div>
  );
}
