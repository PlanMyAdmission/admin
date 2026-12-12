'use client';

import type { ReactNode } from 'react';

import { registerWorkspace } from '@/shared/lib/workspace-element';

export function Workspace({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={className} data-workspace ref={registerWorkspace}>
      {children}
    </div>
  );
}
