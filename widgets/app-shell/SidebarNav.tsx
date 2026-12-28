'use client';

import { X } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';

import styles from './AppShell.module.css';
import { CommandTrigger } from './CommandTrigger';
import { PrimaryNav } from './PrimaryNav';
import { SidebarTrigger } from './SidebarTrigger';
import { useSidebar } from './sidebar-context';

export function SidebarNav({
  admin,
  waiting,
}: {
  admin: boolean;
  waiting: ReactNode;
}) {
  const { setOpenMobile } = useSidebar();

  return (
    <>
      <div className={styles.brandRow}>
        <Image
          className={styles.logo}
          src="/mark.svg"
          alt=""
          width={24}
          height={26}
          priority
        />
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

      <CommandTrigger />

      <nav className={styles.nav} aria-label="Primary">
        <PrimaryNav admin={admin} waiting={waiting} />
      </nav>
    </>
  );
}
