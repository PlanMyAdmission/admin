import type { ReactNode } from 'react';
import { WorkspaceHeader } from '@/shared/ui/layout/WorkspaceHeader';
import { SidebarTrigger } from './SidebarTrigger';

export function SiteHeader({
  title,
  actions,
}: {
  title: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <WorkspaceHeader
      title={title}
      actions={actions}
      leading={<SidebarTrigger />}
    />
  );
}
