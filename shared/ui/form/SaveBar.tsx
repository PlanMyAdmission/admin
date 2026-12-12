'use client';

import { PanelButton } from '../action/PanelButton';
import styles from './SaveBar.module.css';

export function SaveBar({
  hint,
  pending,
  label = 'Save changes',
  canSave = true,
  onDiscard,
}: {
  hint: string;
  pending: boolean;
  label?: string;
  canSave?: boolean;
  onDiscard: () => void;
}) {
  return (
    <div className={styles.island}>
      <span className={styles.hint} role="status" aria-live="polite">
        {hint}
      </span>
      <PanelButton
        disabled={pending}
        onClick={onDiscard}
        size="small"
        type="button"
      >
        Discard
      </PanelButton>
      <PanelButton
        disabled={pending || !canSave}
        pending={pending}
        size="small"
        type="submit"
        variant="primary"
      >
        {label}
      </PanelButton>
    </div>
  );
}
