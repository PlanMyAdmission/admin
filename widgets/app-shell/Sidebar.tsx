'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';

import { ACCOUNT_HREF } from '@/entities/user';
import styles from './AppShell.module.css';
import { isEntryPath } from './nav';
import { useSidebar } from './sidebar-context';

export function Sidebar({
  name,
  email,
  initials,
  nav,
}: {
  name: string;
  email: string;
  initials: string;
  nav: ReactNode;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const { collapsed, openMobile, setOpenMobile } = useSidebar();
  const pathname = usePathname();

  useEffect(() => {
    if (!openMobile || !window.matchMedia('(max-width: 68.75rem)').matches)
      return;
    const panel = panelRef.current;
    const previous = document.activeElement;
    const main = document.getElementById('admin-workbench');
    const wasInert = main?.inert;
    if (main) main.inert = true;
    panel?.querySelector<HTMLElement>('a, button')?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpenMobile(false);
      }
      if (event.key !== 'Tab' || !panel) return;
      const targets = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)'),
      ).filter((node) => node.getClientRects().length > 0);
      const first = targets[0];
      const last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (main) main.inert = wasInert ?? false;
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [openMobile, setOpenMobile]);

  return (
    <>
      {openMobile && (
        <button
          className={styles.backdrop}
          type="button"
          onClick={() => setOpenMobile(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        ref={panelRef}
        aria-label="Workspace navigation"
        className={styles.sidebar}
        data-collapsed={collapsed || undefined}
        data-open={openMobile || undefined}
      >
        {nav}

        <Link
          className={styles.account}
          href={ACCOUNT_HREF}
          aria-current={
            isEntryPath(pathname, ACCOUNT_HREF) ? 'page' : undefined
          }
          onClick={() => setOpenMobile(false)}
          aria-label={collapsed ? `Account settings for ${name}` : undefined}
          title={collapsed ? name : undefined}
        >
          <span className={styles.avatar} aria-hidden="true">
            {initials}
          </span>
          <span className={styles.identity}>
            <span className={styles.name}>{name}</span>
            <span className={styles.email}>{email}</span>
          </span>
        </Link>
      </aside>
    </>
  );
}
