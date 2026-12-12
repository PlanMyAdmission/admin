'use client';

import type { ComponentProps } from 'react';
import styles from './Button.module.css';

export type ButtonVariant =
  'primary' | 'positive' | 'secondary' | 'quiet' | 'danger' | 'text';
type ButtonSize = 'default' | 'small' | 'large';

export function Button({
  variant = 'secondary',
  size = 'default',
  block,
  pending,
  disabled,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  pending?: boolean;
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={[
        styles.button,
        styles[variant],
        size !== 'default' && styles[size],
        block && styles.block,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
