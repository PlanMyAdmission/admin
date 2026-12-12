'use client';

import Link from 'next/link';

import { leadHref } from '@/entities/lead';
import {
  MAX_TOTAL,
  RUNS_PATH,
  RunStatusBadge,
  TOOL_LABELS,
  runHref,
  type ToolRun,
  type ToolRunPage,
} from '@/entities/tool-run';
import { cursorQuery } from '@/shared/api/cursor';
import { useCursorPage } from '@/shared/lib/use-cursor-page';
import { DataTable } from '@/shared/ui/data/DataTable';
import { DateTime } from '@/shared/ui/data/DateTime';
import { ListMore } from '@/shared/ui/data/ListMore';
import table from '@/shared/ui/data/data-table.module.css';
import { NoValue } from '@/shared/ui/status/NoValue';
import { RUN_COLUMNS } from '../model/columns';
import styles from './results.module.css';

export function RunTable({
  first,
  params,
}: {
  first: ToolRunPage;
  params: Record<string, string>;
}) {
  const { items, cursor, pending, error, loadMore } = useCursorPage<
    ToolRun,
    ToolRunPage
  >({
    first,
    select: (page) => page.runs,
    identify: (run) => run.id,
    path: (offset) =>
      `/api/main${RUNS_PATH}${cursorQuery({ cursor: offset, params })}`,
    fallbackError: 'Could not load more results. Please retry.',
  });

  return (
    <>
      <div className={`${table.scroller} ${styles.table}`}>
        <DataTable columns={RUN_COLUMNS} caption="AI results">
          <tbody>
            {items.map((run) => (
              <tr key={run.id}>
                <th scope="row" className={table.rowHead}>
                  <Link className={styles.link} href={runHref(run.id)}>
                    {run.title}
                  </Link>
                </th>
                <td>{TOOL_LABELS[run.tool]}</td>
                <td>
                  {run.overall === null ? (
                    <NoValue label="No score" />
                  ) : (
                    `${run.overall} / ${MAX_TOTAL}`
                  )}
                </td>
                <td>
                  <RunStatusBadge status={run.status} />
                </td>
                <td>
                  {run.lead_id ? (
                    <Link className={styles.link} href={leadHref(run.lead_id)}>
                      View lead
                    </Link>
                  ) : (
                    <NoValue label="Not a lead yet" />
                  )}
                </td>
                <td>
                  <DateTime value={run.created_at} withTime />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>
      <ListMore
        more={cursor !== null}
        pending={pending}
        error={error}
        onMore={() => void loadMore()}
      />
    </>
  );
}
