import type { ComponentProps } from 'react';

import styles from './field.module.css';

export function textareaHeight(rows: number): string {
  return `calc(var(--font-size-input) * var(--line-height-reading) * ${rows} + var(--space-2) * 2 + var(--border-hairline-width) * 2)`;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  const classes = `${styles.control} ${styles.textarea}`;
  return (
    <textarea
      {...props}
      className={className ? `${classes} ${className}` : classes}
    />
  );
}
