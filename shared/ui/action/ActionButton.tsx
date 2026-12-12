'use client';

import type { ReactNode } from 'react';
import { Button } from './Button';

export function ActionButton({
  onClick,
  variant = 'secondary',
  disabled,
  children,
}: {
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      onClick={onClick}
      variant={variant}
      disabled={disabled}
      size="large"
      block
    >
      {children}
    </Button>
  );
}
