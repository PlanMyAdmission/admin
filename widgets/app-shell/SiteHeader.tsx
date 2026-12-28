import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { WorkspaceHeader } from '@/shared/ui/layout/WorkspaceHeader';
import styles from './AppShell.module.css';
import { SidebarTrigger } from './SidebarTrigger';

export function SiteHeader({
  title,
  note,
  back,
  actions,
}: {
  title: ReactNode;
  note?: string;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <WorkspaceHeader
      title={title}
      note={note}
      actions={actions}
      leading={
        <>
          <SidebarTrigger />
          {back && (
            <Link
              className={styles.back}
              href={back.href}
              aria-label={back.label}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </Link>
          )}
        </>
      }
    />
  );
}
