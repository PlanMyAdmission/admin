import type { ReactNode } from 'react';

import {
  ALL_LEADS_SEGMENT,
  FOLLOW_UPS_SEGMENT,
  LEADS_HREF,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  NO_COUNSELLOR,
  NO_NEXT_STEP_SEGMENT,
} from '@/entities/lead';
import { getLeadQueue, listLeadCountries } from '@/entities/lead/server';
import { staffNames } from '@/entities/user/server';
import { requireVerifiedViewer } from '@/shared/session';
import { SearchField } from '@/shared/ui/data/SearchField';
import { ParamSelect } from '@/shared/ui/field/ParamSelect';
import { SegmentTabs } from '@/shared/ui/layout/SegmentTabs';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { FILTER_PARAMS } from '../model/filters';
import styles from './leads.module.css';

export async function LeadsLayout({ children }: { children: ReactNode }) {
  await requireVerifiedViewer();
  const [queue, countries, staff] = await Promise.all([
    getLeadQueue(),
    listLeadCountries(),
    staffNames(),
  ]);

  return (
    <>
      <SiteHeader title="Leads" />
      <PageBody flush>
        <SegmentTabs
          label="Lead lists"
          placement="bar"
          base={LEADS_HREF}
          keep={FILTER_PARAMS}
          tabs={[
            { segment: null, label: 'To call', count: queue.to_call },
            {
              segment: FOLLOW_UPS_SEGMENT,
              label: 'Follow-ups',
              count: queue.follow_ups_due,
            },
            {
              segment: NO_NEXT_STEP_SEGMENT,
              label: 'No next step',
              count: queue.no_next_step,
            },
            { segment: ALL_LEADS_SEGMENT, label: 'All' },
          ]}
        />
        <div className={styles.filters}>
          <SearchField label="Search name, phone or email" />
          <ParamSelect
            name="status"
            label="Stage"
            any="Any stage"
            options={LEAD_STATUSES.map((value) => ({
              value,
              label: LEAD_STATUS_LABELS[value],
            }))}
          />
          <ParamSelect
            name="country"
            label="Country"
            any="Any country"
            options={countries.map((value) => ({ value, label: value }))}
          />
          <ParamSelect
            name="counsellor"
            label="Counsellor"
            any="Any counsellor"
            options={[
              { value: NO_COUNSELLOR, label: 'No one yet' },
              ...Object.entries(staff).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>
        {children}
      </PageBody>
    </>
  );
}
