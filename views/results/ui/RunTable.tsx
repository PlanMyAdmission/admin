'use client';

import Link from 'next/link';

import { leadHref } from '@/entities/lead';
import {
  RUNS_PATH,
  runHref,
  runOutcome,
  type ToolRun,
  type ToolRunPage,
} from '@/entities/tool-run';
import { cursorQuery } from '@/shared/api/cursor';
import { useCursorPage } from '@/shared/lib/use-cursor-page';
import { DataTable } from '@/shared/ui/data/DataTable';
import { DateTime } from '@/shared/ui/data/DateTime';
import { ListMore } from '@/shared/ui/data/ListMore';
import table from '@/shared/ui/data/data-table.module.css';
import { RUN_COLUMNS } from '../model/columns';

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
      <DataTable columns={RUN_COLUMNS} caption="AI results">
        <tbody>
          {items.map((run) => (
            <tr key={run.id} className={table.linked}>
              <th scope="row">
                <Link className={table.name} href={runHref(run.id)}>
                  {run.title}
                </Link>
              </th>
              <td>
                {run.lead_id ? (
                  <Link className={table.above} href={leadHref(run.lead_id)}>
                    {run.lead_name ?? 'View lead'}
                  </Link>
                ) : (
                  <span className={table.quiet}>Not a lead yet</span>
                )}
              </td>
              <td>{runOutcome(run)}</td>
              <td className={table.narrow}>
                <DateTime value={run.created_at} withTime />
              </td>
            </tr>
          ))}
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
