'use client';

import { PanelLeft } from 'lucide-react';

import { useModifierKey } from '@/shared/lib/use-modifier-key';
import styles from './AppShell.module.css';
import { useSidebar } from './sidebar-context';

export function SidebarTrigger({ rail }: { rail?: boolean } = {}) {
  const { toggle } = useSidebar();
  const modifier = useModifierKey();

  return (
    <button
      className={rail ? styles.railTrigger : styles.trigger}
      type="button"
      onClick={toggle}
      aria-label="Toggle sidebar"
      title={`Toggle sidebar (${modifier}B)`}
    >
      <PanelLeft size={18} />
    </button>
  );
}
