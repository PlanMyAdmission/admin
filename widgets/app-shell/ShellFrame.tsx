import { cookies } from 'next/headers';
import type { ReactNode } from 'react';

import { displayName, initialsOf, requireViewer } from '@/shared/session';
import { AppShell } from './AppShell';
import { SIDEBAR_COOKIE } from './cookies';

export async function ShellFrame({ children }: { children: ReactNode }) {
  const [viewer, jar] = await Promise.all([requireViewer(), cookies()]);

  return (
    <AppShell
      name={displayName(viewer)}
      email={viewer.email}
      initials={initialsOf(viewer)}
      admin={viewer.role === 'admin'}
      collapsed={jar.get(SIDEBAR_COOKIE)?.value === 'true'}
    >
      {children}
    </AppShell>
  );
}
