import Link from 'next/link';

import {
  FOLLOW_UPS_HREF,
  LEADS_HREF,
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  type LeadStats,
} from '@/entities/lead';
import { getLeadQueue, getLeadStats, listLeads } from '@/entities/lead/server';
import { listStaff } from '@/entities/user/server';
import { startOfTomorrow } from '@/shared/lib/calendar';
import { readPeriod } from '@/shared/lib/period';
import { requestClock, requestTimeZone } from '@/shared/lib/request-clock';
import type { SearchParams } from '@/shared/lib/search-params';
import { requireVerifiedViewer } from '@/shared/session';
import { Bars } from '@/shared/ui/data/Bars';
import { PeriodSelect } from '@/shared/ui/field/PeriodSelect';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { Panel, PanelEmpty } from '@/shared/ui/layout/Panel';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { counsellorRows } from '../model/counsellors';
import { greeting, queueSentence } from '../model/summary';
import { CallList } from './CallList';
import { CounsellorLoad } from './CounsellorLoad';
import { Figures } from './Figures';
import styles from './overview.module.css';

const CALLS_SHOWN = 5;
const WEEK = 7;
const LONG_PERIOD = 90;

function Breakdowns({ stats }: { stats: LeadStats }) {
  return (
    <div className={styles.two}>
      <Panel title="Where new leads are now" note="Leads">
        <Bars
          items={LEAD_STATUSES.map((key) => ({
            key,
            label: LEAD_STATUS_LABELS[key],
            value: stats.by_status[key] ?? 0,
            good: key === 'enrolled',
          }))}
        />
      </Panel>
      <Panel title="Where they came from" note="Leads">
        <Bars
          items={LEAD_SOURCES.map((key) => ({
            key,
            label: LEAD_SOURCE_LABELS[key],
            value: stats.by_source[key] ?? 0,
          })).sort((a, b) => b.value - a.value)}
        />
      </Panel>
    </div>
  );
}

export async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const viewer = await requireVerifiedViewer();
  const admin = viewer.role === 'admin';
  const days = readPeriod((await searchParams).days);
  const mine: Record<string, string> = admin ? {} : { mine: 'true' };
  const [stats, queue, waiting, followUps, any, staff, { now }, timeZone] =
    await Promise.all([
      getLeadStats(days, days === LONG_PERIOD ? WEEK : 1),
      getLeadQueue(),
      listLeads({ view: 'to_call', ...mine }, CALLS_SHOWN),
      admin ? null : listLeads({ view: 'follow_ups', ...mine }, CALLS_SHOWN),
      listLeads({}, 1),
      admin ? listStaff() : [],
      requestClock(),
      requestTimeZone(),
    ]);

  if (any.leads.length === 0) {
    return (
      <>
        <SiteHeader title="Overview" />
        <PageBody flush>
          <EmptyState
            title="No leads yet"
            description="People appear here when they fill in a form, use a tool or talk to the chatbot on the website."
          />
        </PageBody>
      </>
    );
  }

  const tomorrow = startOfTomorrow(new Date(now), timeZone).getTime();
  const due = (followUps?.leads ?? []).filter(
    ({ follow_up_at }) => follow_up_at && Date.parse(follow_up_at) < tomorrow,
  );

  const waitingPanel = (
    <Panel
      title="Waiting for a first call"
      action={
        waiting.leads.length > 0 && <Link href={LEADS_HREF}>Open list</Link>
      }
    >
      {waiting.leads.length > 0 ? (
        <CallList leads={waiting.leads} />
      ) : (
        <PanelEmpty
          title="No one is waiting"
          description="New leads from the website appear here."
        />
      )}
    </Panel>
  );
  const figures = <Figures stats={stats} />;

  return (
    <>
      <SiteHeader title="Overview" actions={<PeriodSelect />} />
      <PageBody flush>
        <div className={styles.overview}>
          <p className={styles.summary}>
            {!admin && `${greeting(viewer.first_name, now, timeZone)} `}
            {queueSentence(queue)}
          </p>
          {admin && figures}
          <div className={styles.two}>
            {waitingPanel}
            {admin ? (
              <CounsellorLoad rows={counsellorRows(queue, staff)} />
            ) : (
              <Panel
                title="Follow-ups"
                action={
                  due.length > 0 && (
                    <Link href={FOLLOW_UPS_HREF}>Open list</Link>
                  )
                }
              >
                {due.length > 0 ? (
                  <CallList leads={due} />
                ) : (
                  <PanelEmpty
                    title="Nothing due today"
                    description="Set a follow-up on a lead and it appears here on the day."
                  />
                )}
              </Panel>
            )}
          </div>
          {!admin && figures}
          <Breakdowns stats={stats} />
        </div>
      </PageBody>
    </>
  );
}
