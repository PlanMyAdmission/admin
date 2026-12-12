'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

import { todayKey, widestRange } from '@/shared/lib/date-range';
import { useDisplayTimeZone } from '@/shared/lib/use-clock';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { EmptyState } from '@/shared/ui/layout/EmptyState';

export function SearchEmpty({
  q,
  what,
  dated = true,
}: {
  q: string;
  what: string;
  dated?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const timeZone = useDisplayTimeZone();
  const [pending, start] = useTransition();

  function searchAllDates() {
    const { from, to } = widestRange(todayKey(timeZone));
    const query = new URLSearchParams(params.toString());
    query.delete('range');
    query.set('from', from);
    query.set('to', to);
    start(() => router.replace(`?${query.toString()}`, { scroll: false }));
  }

  return (
    <EmptyState
      compact
      title={`No ${what} match “${q}”`}
      description={dated ? 'Nothing in these dates.' : undefined}
      action={
        dated ? (
          <PanelButton size="small" pending={pending} onClick={searchAllDates}>
            Search all dates
          </PanelButton>
        ) : undefined
      }
    />
  );
}
