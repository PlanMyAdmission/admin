import {
  LEAD_SOURCE_LABELS,
  lostReasonLabel,
  type LeadSource,
} from '@/entities/lead';
import { getLeadReport } from '@/entities/lead/server';
import { readPeriod } from '@/shared/lib/period';
import type { SearchParams } from '@/shared/lib/search-params';
import { requireAdmin } from '@/shared/session';
import { Bars } from '@/shared/ui/data/Bars';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { bestSource, bookedRate } from '../model/report';
import { ReachTable } from './ReachTable';
import { ReportSection } from './ReportSection';
import styles from './reports.module.css';

const sourceLabel = (key: string | null) =>
  LEAD_SOURCE_LABELS[key as LeadSource] ?? key;

export async function LeadReportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const report = await getLeadReport(readPeriod((await searchParams).days));

  if (report.by_source.length === 0) {
    return (
      <EmptyState
        title="No leads in this period"
        description="Reports fill in once people arrive from the website. Try a longer period."
      />
    );
  }

  const best = bestSource(report.by_source);

  return (
    <>
      <ReportSection
        title={
          best
            ? `${sourceLabel(best.key)} brings the leads most likely to book`
            : 'Where leads came from'
        }
        description="People who arrived in this period, and how far they have got. Booked includes enrolled."
      >
        <ReachTable
          first="Source"
          rows={[...report.by_source].sort(
            (a, b) => bookedRate(b) - bookedRate(a),
          )}
          name={sourceLabel}
        />
      </ReportSection>
      <ReportSection title="Countries they want">
        <ReachTable
          first="Country"
          rows={report.by_country}
          name={(key) => key ?? 'No country yet'}
        />
      </ReportSection>
      <ReportSection title="Why leads were lost">
        {report.lost_reasons.length > 0 ? (
          <div className={styles.reasons}>
            <Bars
              items={report.lost_reasons.map(({ key, count }) => ({
                key: key ?? '',
                label: lostReasonLabel(key),
                value: count,
              }))}
            />
          </div>
        ) : (
          <p>No leads from this period were lost.</p>
        )}
      </ReportSection>
    </>
  );
}
