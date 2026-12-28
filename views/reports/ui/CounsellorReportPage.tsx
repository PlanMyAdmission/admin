import { getLeadQueue, getLeadReport } from '@/entities/lead/server';
import { staffNames } from '@/entities/user/server';
import { durationLabel } from '@/shared/lib/duration';
import { readPeriod } from '@/shared/lib/period';
import type { SearchParams } from '@/shared/lib/search-params';
import { requireAdmin } from '@/shared/session';
import { DataTable, columnClass } from '@/shared/ui/data/DataTable';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { NoValue } from '@/shared/ui/status/NoValue';
import { COUNSELLOR_COLUMNS, percent } from '../model/report';
import { ReportSection } from './ReportSection';

export async function CounsellorReportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const [{ by_counsellor }, queue, staff] = await Promise.all([
    getLeadReport(readPeriod((await searchParams).days)),
    getLeadQueue(),
    staffNames(),
  ]);

  if (by_counsellor.length === 0) {
    return (
      <EmptyState
        title="No leads in this period"
        description="Try a longer period."
      />
    );
  }

  const nameOf = (id: string | null) =>
    id ? (staff[id] ?? 'Former staff') : 'No one yet';
  const overdueOf = (id: string | null) =>
    queue.counsellors.find((entry) => entry.assigned_to === id)?.overdue ?? 0;

  return (
    <ReportSection
      title="How each counsellor is doing"
      description="Leads that arrived in this period. Overdue is right now."
    >
      <DataTable columns={COUNSELLOR_COLUMNS}>
        <tbody>
          {by_counsellor.map((row) => (
            <tr key={row.key}>
              <th scope="row">{nameOf(row.key)}</th>
              {[
                row.total,
                row.median_minutes_to_contact === null
                  ? 'None yet'
                  : durationLabel(row.median_minutes_to_contact),
                row.booked,
                percent(row) ?? <NoValue key="rate" />,
                overdueOf(row.key),
              ].map((cell, index) => (
                <td
                  key={COUNSELLOR_COLUMNS[index + 1].key}
                  className={columnClass(COUNSELLOR_COLUMNS[index + 1])}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </DataTable>
    </ReportSection>
  );
}
