'use client';

import Link from 'next/link';

import {
  LEADS_PATH,
  LEAD_SOURCE_LABELS,
  LeadStatusBadge,
  leadHref,
  studyPlan,
  type Lead,
  type LeadPage,
} from '@/entities/lead';
import { cursorQuery } from '@/shared/api/cursor';
import { useCursorPage } from '@/shared/lib/use-cursor-page';
import { DataTable } from '@/shared/ui/data/DataTable';
import { DateTime } from '@/shared/ui/data/DateTime';
import { ListMore } from '@/shared/ui/data/ListMore';
import table from '@/shared/ui/data/data-table.module.css';
import { NoValue } from '@/shared/ui/status/NoValue';
import { LEAD_COLUMNS } from './columns';
import styles from './LeadTable.module.css';

export function LeadTable({
  first,
  staff,
  params,
  more = true,
}: {
  first: LeadPage;
  staff: Record<string, string>;
  params: Record<string, string>;
  more?: boolean;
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

  const counsellor = (lead: Lead) =>
    lead.assigned_to ? (staff[lead.assigned_to] ?? 'Former staff') : null;

  return (
    <>
      <div className={`${table.scroller} ${styles.wide}`}>
        <DataTable columns={LEAD_COLUMNS} caption="Leads">
          <tbody>
            {items.map((lead) => (
              <tr key={lead.id}>
                <th scope="row" className={table.rowHead}>
                  <Link className={styles.name} href={leadHref(lead.id)}>
                    {lead.name}
                  </Link>
                  <span className={styles.detail}>{lead.phone}</span>
                </th>
                <td>
                  <span className={styles.value}>
                    {lead.country ?? <NoValue label="No country yet" />}
                  </span>
                  <span className={styles.detail}>{studyPlan(lead)}</span>
                </td>
                <td>
                  <LeadStatusBadge status={lead.status} />
                </td>
                <td>{LEAD_SOURCE_LABELS[lead.source]}</td>
                <td>{counsellor(lead) ?? <NoValue label="No one yet" />}</td>
                <td>
                  <DateTime value={lead.created_at} withTime />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>
      <ul className={styles.narrow}>
        {items.map((lead) => (
          <li key={lead.id}>
            <Link className={styles.card} href={leadHref(lead.id)}>
              <span className={styles.cardMain}>
                <span className={styles.name}>{lead.name}</span>
                <span className={styles.detail}>
                  {[lead.country, lead.intake].filter(Boolean).join(', ') ||
                    lead.phone}
                </span>
              </span>
              <span className={styles.cardEnd}>
                <LeadStatusBadge status={lead.status} />
                <span className={styles.detail}>
                  <DateTime value={lead.created_at} recent />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {more && (
        <ListMore
          more={cursor !== null}
          pending={pending}
          error={error}
          onMore={() => void loadMore()}
        />
      )}
    </>
  );
}
