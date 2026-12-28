'use client';

import { Search } from 'lucide-react';

import { useModifierKey } from '@/shared/lib/use-modifier-key';
import styles from './AppShell.module.css';
import { useCommand } from './command-context';
import { useSidebar } from './sidebar-context';

export function CommandTrigger() {
  const { open, openCommand } = useCommand();
  const { collapsed } = useSidebar();
  const modifier = useModifierKey();

  return (
    <div className={styles.commandRow}>
      <button
        type="button"
        className={`${styles.item} ${styles.commandTrigger}`}
        onClick={openCommand}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts={modifier === '⌘' ? 'Meta+K' : 'Control+K'}
        aria-label={collapsed ? 'Search' : undefined}
        title={`Search (${modifier}K)`}
      >
        <Search className={styles.icon} size={18} aria-hidden="true" />
        <span className={styles.label}>Search</span>
        <kbd className={styles.commandKeys}>{modifier}K</kbd>
      </button>
    </div>
  );
}
