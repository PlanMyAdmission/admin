import type { ReactNode } from 'react';

import styles from './Button.module.css';

export function ContactLink({
  href,
  variant = 'secondary',
  newTab,
  onClick,
  children,
}: {
  href: string;
  variant?: 'primary' | 'secondary';
  newTab?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <a
      className={`${styles.button} ${styles[variant]} ${styles.small}`}
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      onClick={onClick}
    >
      {children}
    </a>
  );
}
