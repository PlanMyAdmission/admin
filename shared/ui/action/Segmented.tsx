'use client';

import type { ReactNode } from 'react';
import styles from './Segmented.module.css';

type SegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  pending,
}: {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  pending?: boolean;
}) {
  return (
    <div
      className={styles.group}
      role="group"
      aria-label={label}
      aria-busy={pending || undefined}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={styles.option}
          aria-pressed={option.value === value}
          disabled={option.disabled || pending}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}
