import { cookies } from 'next/headers';
import { Suspense, type ReactNode } from 'react';

import { STAFF_ROLE_LABELS } from '@/entities/user';
import { ceronicaAgentId, ceronicaPublicUrl } from '@/shared/config/env';
import { displayName, initialsOf, requireViewer } from '@/shared/session';
import { AppShell } from './AppShell';
import { CERONICA_COOKIE, SIDEBAR_COOKIE } from './cookies';
import { WaitingCount } from './WaitingCount';

export async function ShellFrame({ children }: { children: ReactNode }) {
  const [viewer, jar] = await Promise.all([requireViewer(), cookies()]);
  const agentId = ceronicaAgentId();

  return (
    <AppShell
      name={displayName(viewer)}
      role={STAFF_ROLE_LABELS[viewer.role]}
      initials={initialsOf(viewer)}
      admin={viewer.role === 'admin'}
      collapsed={jar.get(SIDEBAR_COOKIE)?.value === 'true'}
      assistant={agentId ? { agentId, baseUrl: ceronicaPublicUrl() } : null}
      assistantOpen={jar.get(CERONICA_COOKIE)?.value === 'true'}
      waiting={
        <Suspense fallback={null}>
          <WaitingCount />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
