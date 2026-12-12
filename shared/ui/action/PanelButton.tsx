'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button, type ButtonVariant } from './Button';
import styles from './Button.module.css';

export function PanelButton({
  children,
  variant = 'secondary',
  size = 'default',
  type = 'button',
  href,
  newTab,
  disabled,
  pending,
  onClick,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: 'default' | 'small';
  type?: 'button' | 'submit';
  href?: string;
  newTab?: boolean;
  disabled?: boolean;
  pending?: boolean;
  onClick?: () => void;
}) {
  const className = [
    styles.button,
    styles[variant],
    size === 'small' && styles.small,
  ]
    .filter(Boolean)
    .join(' ');
  if (href) {
    if (disabled || pending)
      return (
        <span
          role="link"
          aria-disabled="true"
          aria-busy={pending || undefined}
          className={className}
        >
          {children}
        </span>
      );
    return (
      <Link
        className={className}
        href={href}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
      >
        {children}
      </Link>
    );
  }
  return (
    <Button
      variant={variant}
      size={size}
      type={type}
      disabled={disabled}
      pending={pending}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
