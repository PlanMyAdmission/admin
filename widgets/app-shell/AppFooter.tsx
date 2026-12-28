'use client';

import Image from 'next/image';

import { ASSISTANT_NAME, useCeronica } from '@/features/ceronica';
import { useModifierKey } from '@/shared/lib/use-modifier-key';
import styles from './AppShell.module.css';

export function AppFooter() {
  const { open, toggle } = useCeronica();
  const modifier = useModifierKey();

  if (open) return null;

  return (
    <footer className={styles.footer}>
      <button
        id="admin-assistant-toggle"
        className={styles.ceronicaTab}
        type="button"
        onClick={toggle}
        aria-expanded="false"
        aria-controls="admin-assistant-panel"
        title={`${ASSISTANT_NAME} (${modifier}J)`}
      >
        <Image src="/mark.svg" alt="" width={14} height={15} />
        {ASSISTANT_NAME}
      </button>
    </footer>
  );
}
