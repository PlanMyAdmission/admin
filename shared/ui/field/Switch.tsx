'use client';

import { Skeleton } from '../status/Skeleton';
import styles from './Switch.module.css';

export function Switch({
  id,
  checked,
  onChange,
  disabled,
  label,
}: {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      id={id}
      className={styles.switch}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.thumb} />
    </button>
  );
}

export function SwitchSkeleton() {
  return (
    <span className={styles.slot}>
      <Skeleton height="100%" radius="var(--radius-round)" />
    </span>
  );
}
