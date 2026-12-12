import type { ReactNode } from 'react';

import { requireVerifiedViewer } from '@/shared/session';
import { requestClock } from '@/shared/lib/request-clock';
import { ClockProvider } from '@/shared/lib/use-clock';
import { ShellFrame } from '@/widgets/app-shell/server';

export async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const [, clock] = await Promise.all([
    requireVerifiedViewer(),
    requestClock(),
  ]);

  return (
    <ClockProvider now={clock.now} timeZone={clock.timeZone}>
      <ShellFrame>{children}</ShellFrame>
    </ClockProvider>
  );
}
