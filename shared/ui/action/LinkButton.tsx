import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from './Button.module.css';

export function LinkButton({
  href,
  variant = 'secondary',
  children,
}: {
  href: string;
  variant?: 'primary' | 'secondary';
  children: ReactNode;
}) {
  const classes = [styles.button, styles[variant], styles.block, styles.large];

  return (
    <Link className={classes.join(' ')} href={href}>
      {children}
    </Link>
  );
}
