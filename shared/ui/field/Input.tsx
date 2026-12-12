import type { ComponentProps } from 'react';

import styles from './field.module.css';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      {...props}
      className={className ? `${styles.control} ${className}` : styles.control}
    />
  );
}
