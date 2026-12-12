import type { ReactNode } from 'react';

import styles from './AppShell.module.css';
import { ShellProviders } from './ShellProviders';
import { Sidebar } from './Sidebar';
import { SidebarNav } from './SidebarNav';
import { Workspace } from './Workspace';

export function AppShell({
  name,
  email,
  initials,
  admin,
  collapsed,
  children,
}: {
  name: string;
  email: string;
  initials: string;
  admin: boolean;
  collapsed: boolean;
  children: ReactNode;
}) {
  return (
    <ShellProviders defaultCollapsed={collapsed}>
      <a className={styles.skip} href="#admin-main">
        Skip to content
      </a>
      <div className={styles.shell}>
        <div className={styles.shellMain}>
          <Sidebar
            name={name}
            email={email}
            initials={initials}
            nav={<SidebarNav admin={admin} />}
          />
          <div className={styles.workbench} id="admin-workbench">
            <Workspace className={styles.workspace}>
              <main id="admin-main" tabIndex={-1} className={styles.inset}>
                {children}
              </main>
            </Workspace>
          </div>
        </div>
      </div>
    </ShellProviders>
  );
}
