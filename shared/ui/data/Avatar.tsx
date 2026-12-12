import type { ReactNode } from 'react';

import { nameInitials } from '@/shared/lib/initials';
import styles from './Avatar.module.css';

export function Avatar({
  name,
  fallback,
  badge,
}: {
  name: string | null;
  fallback: ReactNode;
  badge: ReactNode;
}) {
  const initials = name ? nameInitials(name) : '';

  return (
    <span className={styles.avatar} aria-hidden="true">
      {initials ? (
        <>
          <span className={styles.initials}>{initials}</span>
          <span className={styles.badge}>{badge}</span>
        </>
      ) : (
        <span className={styles.fallback}>{fallback}</span>
      )}
    </span>
  );
}
