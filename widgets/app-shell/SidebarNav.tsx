'use client';

import { X } from 'lucide-react';

import styles from './AppShell.module.css';
import { PrimaryNav } from './PrimaryNav';
import { SidebarTrigger } from './SidebarTrigger';
import { useSidebar } from './sidebar-context';

export function SidebarNav() {
  const { setOpenMobile } = useSidebar();

  return (
    <>
      <div className={styles.brandRow}>
        <span className={styles.wordmark}>Plan My Admission</span>
        <SidebarTrigger rail />
        <button
          className={styles.mobileClose}
          onClick={() => setOpenMobile(false)}
          type="button"
          aria-label="Close navigation"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav className={styles.nav} aria-label="Primary">
        <PrimaryNav />
      </nav>
    </>
  );
}
