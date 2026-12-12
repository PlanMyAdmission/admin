import {
  LEADS_HREF,
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
} from '@/entities/lead';
import { getLeadStats, listLeads } from '@/entities/lead/server';
import { staffNames } from '@/entities/user/server';
import type { SearchParams } from '@/shared/lib/search-params';
import { requireVerifiedViewer } from '@/shared/session';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { Stat, StatRow } from '@/shared/ui/data/Stat';
import { ParamSelect } from '@/shared/ui/field/ParamSelect';
import { Band, BandHead } from '@/shared/ui/layout/Band';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { NoValue } from '@/shared/ui/status/NoValue';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { LeadTable } from '@/widgets/lead-table';
import {
  DEFAULT_PERIOD_LABEL,
  OTHER_PERIODS,
  durationLabel,
  periodLabel,
  readPeriod,
} from '../model/period';
import { Breakdown } from './Breakdown';
import styles from './overview.module.css';

const NEWEST_LEADS = 5;

export async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireVerifiedViewer();
  const days = readPeriod((await searchParams).days);
  const [stats, waiting, staff] = await Promise.all([
    getLeadStats(days),
    listLeads({ status: 'new' }, NEWEST_LEADS),
    staffNames(),
  ]);

  return (
    <>
      <SiteHeader
        title="Overview"
        actions={
          <ParamSelect
            name="days"
            label="Period"
            any={DEFAULT_PERIOD_LABEL}
            options={OTHER_PERIODS}
          />
        }
      />
      <PageBody flush>
        <StatRow>
          <Stat
            label="New leads"
            value={stats.total}
            note={periodLabel(days)}
          />
          <Stat label="In the last 24 hours" value={stats.last_24h} />
          <Stat
            label="Usual time to first contact"
            value={
              durationLabel(stats.median_minutes_to_contact) ?? (
                <NoValue label="No one contacted yet" />
              )
            }
            note="Half are contacted sooner"
          />
        </StatRow>
        <div className={styles.sections}>
          <Band>
            <BandHead
              label="Waiting for a first call"
              action={
                <PanelButton size="small" href={LEADS_HREF}>
                  See all leads
                </PanelButton>
              }
            />
            {waiting.leads.length === 0 ? (
              <EmptyState
                compact
                title="Everyone has been contacted"
                description="New leads from the website appear here."
              />
            ) : (
              <LeadTable
                first={waiting}
                staff={staff}
                params={{ status: 'new' }}
                more={false}
              />
            )}
          </Band>
          <div className={styles.pair}>
            <Breakdown
              title="Where leads stand"
              keys={LEAD_STATUSES}
              labels={LEAD_STATUS_LABELS}
              counts={stats.by_status}
            />
            <Breakdown
              title="Where they came from"
              keys={LEAD_SOURCES}
              labels={LEAD_SOURCE_LABELS}
              counts={stats.by_source}
            />
          </div>
        </div>
      </PageBody>
    </>
  );
}
