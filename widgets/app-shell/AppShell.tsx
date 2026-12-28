import type { ReactNode } from 'react';

import { CeronicaDock, type Assistant } from '@/features/ceronica';
import { ToastHost } from '@/shared/ui/status/ToastHost';
import { AppFooter } from './AppFooter';
import styles from './AppShell.module.css';
import { CommandLayer } from './CommandLayer';
import { ShellProviders } from './ShellProviders';
import { Sidebar } from './Sidebar';
import { SidebarNav } from './SidebarNav';
import { Workspace } from './Workspace';

export function AppShell({
  name,
  role,
  initials,
  admin,
  collapsed,
  assistant,
  assistantOpen,
  waiting,
  children,
}: {
  name: string;
  role: string;
  initials: string;
  admin: boolean;
  collapsed: boolean;
  assistant: Assistant | null;
  assistantOpen: boolean;
  waiting: ReactNode;
  children: ReactNode;
}) {
  return (
    <ShellProviders
      defaultCollapsed={collapsed}
      defaultCeronicaOpen={Boolean(assistant) && assistantOpen}
      assistant={Boolean(assistant)}
    >
      <a className={styles.skip} href="#admin-main">
        Skip to content
      </a>
      <div className={styles.shell}>
        <div className={styles.shellMain}>
          <Sidebar
            name={name}
            role={role}
            initials={initials}
            nav={<SidebarNav admin={admin} waiting={waiting} />}
          />
          <div className={styles.workbench} id="admin-workbench">
            <Workspace className={styles.workspace}>
              <main id="admin-main" tabIndex={-1} className={styles.inset}>
                {children}
              </main>
            </Workspace>
            {assistant && <CeronicaDock assistant={assistant} />}
          </div>
        </div>
        {assistant && <AppFooter />}
      </div>
      <CommandLayer admin={admin} assistant={Boolean(assistant)} />
      <ToastHost />
    </ShellProviders>
  );
}
