'use client';

import { usePathname } from 'next/navigation';

import { PanelButton } from '@/shared/ui/action/PanelButton';

export function ClearFilters() {
  return (
    <PanelButton size="small" href={usePathname()}>
      Clear filters
    </PanelButton>
  );
}
