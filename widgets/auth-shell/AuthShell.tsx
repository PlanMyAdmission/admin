import type { ReactNode } from 'react';

import { PRIVACY_URL, TERMS_URL } from '@/shared/config/site';
import styles from './AuthShell.module.css';

export function AuthShell({
  title,
  lede,
  badge,
  children,
  alt,
}: {
  title: string;
  lede?: string;
  badge?: ReactNode;
  children?: ReactNode;
  alt?: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <div className={styles.top}>
          {badge ?? <span className={styles.wordmark}>Plan My Admission</span>}
          <h1 className={styles.title}>{title}</h1>
          {lede && <p className={styles.lede}>{lede}</p>}
        </div>

        {children}

        {alt && <p className={styles.alt}>{alt}</p>}
      </div>

      <div className={styles.legal}>
        <a href={TERMS_URL}>Terms of use</a>
        <a href={PRIVACY_URL}>Privacy policy</a>
      </div>
    </main>
  );
}
