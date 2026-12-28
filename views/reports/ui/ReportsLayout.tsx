import type { ReactNode } from 'react';

import { PERIOD_PARAM } from '@/shared/lib/period';
import { requireAdmin } from '@/shared/session';
import { PeriodSelect } from '@/shared/ui/field/PeriodSelect';
import { SegmentTabs } from '@/shared/ui/layout/SegmentTabs';
import { PageBody, SiteHeader } from '@/widgets/app-shell';

export async function ReportsLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <>
      <SiteHeader title="Reports" actions={<PeriodSelect />} />
      <PageBody flush>
        <SegmentTabs
          label="Reports"
          placement="bar"
          base="/reports"
          keep={[PERIOD_PARAM]}
          tabs={[
            { segment: null, label: 'Leads' },
            { segment: 'counsellors', label: 'Counsellors' },
          ]}
        />
        {children}
      </PageBody>
    </>
  );
}
