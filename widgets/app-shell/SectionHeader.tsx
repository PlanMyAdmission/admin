'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { sectionLabel } from './nav';
import { SiteHeader } from './SiteHeader';

export function SectionHeader({ actions }: { actions?: ReactNode }) {
  return <SiteHeader title={sectionLabel(usePathname())} actions={actions} />;
}
