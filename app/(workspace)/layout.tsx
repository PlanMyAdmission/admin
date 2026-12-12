import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { NOINDEX } from '@/shared/lib/seo';
import { WorkspaceLayout } from '@/views/workspace-layout';

export const metadata: Metadata = NOINDEX;

export default function Layout({ children }: { children: ReactNode }) {
  return <WorkspaceLayout>{children}</WorkspaceLayout>;
}
