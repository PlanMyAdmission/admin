import type { ComponentProps } from 'react';

import styles from './field.module.css';

export function Select({ className, ...props }: ComponentProps<'select'>) {
  const classes = `${styles.control} ${styles.select}`;
  return (
    <select
      {...props}
      className={className ? `${classes} ${className}` : classes}
    />
  );
}
