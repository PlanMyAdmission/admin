'use client';

import Link from 'next/link';
import { Fragment } from 'react';

import {
  LEADS_PATH,
  LEAD_STATUS_LABELS,
  leadHref,
  type Lead,
  type LeadPage,
} from '@/entities/lead';
import { cursorQuery } from '@/shared/api/cursor';
import { dayLabel, zonedTime } from '@/shared/lib/calendar';
import {
  RELATIVE_TICK_MS,
  useClock,
  useDisplayTimeZone,
} from '@/shared/lib/use-clock';
import { useCursorPage } from '@/shared/lib/use-cursor-page';
import { DataTable } from '@/shared/ui/data/DataTable';
import { ListMore } from '@/shared/ui/data/ListMore';
import table from '@/shared/ui/data/data-table.module.css';
import { LEAD_COLUMNS } from './columns';
import { followUpGroup } from './groups';
import { NextStepLabel } from './NextStepLabel';

export function LeadTable({
  first,
  staff,
  params,
  grouped,
}: {
  first: LeadPage;
  staff: Record<string, string>;
  params: Record<string, string>;
  grouped?: boolean;
}) {
  const { items, cursor, pending, error, loadMore } = useCursorPage<
    Lead,
    LeadPage
  >({
    first,
    select: (page) => page.leads,
    identify: (lead) => lead.id,
    path: (offset) =>
      `/api/main${LEADS_PATH}${cursorQuery({ cursor: offset, params })}`,
    fallbackError: 'Could not load more leads. Please retry.',
  });
  const now = useClock(RELATIVE_TICK_MS) ?? 0;
  const timeZone = useDisplayTimeZone();
  const today = zonedTime(new Date(now), timeZone);
  const groupOf = (lead: Lead | undefined) =>
    lead && grouped ? followUpGroup(lead, now, timeZone) : null;

  return (
    <>
      <DataTable columns={LEAD_COLUMNS} caption="Leads">
        <tbody>
          {items.map((lead, index) => {
            const group = groupOf(lead);
            return (
              <Fragment key={lead.id}>
                {group !== groupOf(items[index - 1]) && (
                  <tr>
                    <th className={table.group} scope="rowgroup">
                      {group}
                    </th>
                    <td className={table.narrow} colSpan={2} />
                    <td className={table.medium} colSpan={2} />
                    <td />
                  </tr>
                )}
                <tr className={table.linked}>
                  <th scope="row">
                    <Link className={table.name} href={leadHref(lead.id)}>
                      {lead.name}
                    </Link>
                    <span className={table.detail}>{lead.phone}</span>
                  </th>
                  <td className={table.narrow}>
                    {lead.country ?? (
                      <span className={table.quiet}>No country yet</span>
                    )}
                    <span className={table.detail}>
                      {[lead.topic, lead.intake].filter(Boolean).join(', ')}
                    </span>
                  </td>
                  <td className={table.narrow}>
                    {LEAD_STATUS_LABELS[lead.status]}
                  </td>
                  <td className={table.medium}>
                    {lead.assigned_to ? (
                      (staff[lead.assigned_to] ?? 'Former staff')
                    ) : (
                      <span className={table.quiet}>No one yet</span>
                    )}
                  </td>
                  <td className={table.medium}>
                    {dayLabel(
                      zonedTime(new Date(lead.created_at), timeZone),
                      today,
                    )}
                  </td>
                  <td>
                    <NextStepLabel lead={lead} now={now} timeZone={timeZone} />
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </DataTable>
      <ListMore
        more={cursor !== null}
        pending={pending}
        error={error}
        onMore={() => void loadMore()}
      />
    </>
  );
}
