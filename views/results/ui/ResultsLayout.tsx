import type { ReactNode } from 'react';

import { RESULTS_HREF } from '@/entities/tool-run';
import { requireVerifiedViewer } from '@/shared/session';
import { SegmentTabs } from '@/shared/ui/layout/SegmentTabs';
import { PageBody, SiteHeader } from '@/widgets/app-shell';

export async function ResultsLayout({ children }: { children: ReactNode }) {
  await requireVerifiedViewer();

  return (
    <>
      <SiteHeader title="AI results" />
      <PageBody flush>
        <SegmentTabs
          label="AI results"
          placement="bar"
          base={RESULTS_HREF}
          tabs={[
            { segment: null, label: 'All' },
            { segment: 'document-reviews', label: 'Document reviews' },
            { segment: 'university-matches', label: 'University matches' },
          ]}
        />
        {children}
      </PageBody>
    </>
  );
}
