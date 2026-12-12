'use client';

import type { ComponentProps } from 'react';
import styles from './IconButton.module.css';

export function IconButton({
  label,
  className,
  type = 'button',
  children,
  ...props
}: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={label}
      className={[styles.button, className].filter(Boolean).join(' ')}
    >
      {children}
    </button>
  );
}
