import { Suspense, type ReactNode } from 'react';

import { ACCOUNT_HREF } from '@/entities/user';
import { requireViewer } from '@/shared/session';
import { DateTime } from '@/shared/ui/data/DateTime';
import {
  SettingsLayout,
  SettingsTitle,
} from '@/shared/ui/layout/SettingsSection';
import { SegmentTabs } from '@/shared/ui/layout/SegmentTabs';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import { PageBody, SidebarTrigger } from '@/widgets/app-shell';

async function MemberSince() {
  const viewer = await requireViewer();
  return (
    <>
      Member since <DateTime value={viewer.created_at} />
    </>
  );
}

export function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <PageBody flush layout="settings">
      <SettingsLayout>
        <SettingsTitle
          leading={<SidebarTrigger />}
          title="Account"
          description={
            <Suspense fallback={<SkeletonText width="12rem" size="body" />}>
              <MemberSince />
            </Suspense>
          }
        />
        <SegmentTabs
          label="Account settings"
          base={ACCOUNT_HREF}
          tabs={[
            { segment: null, label: 'Profile' },
            { segment: 'security', label: 'Security' },
            { segment: 'appearance', label: 'Appearance' },
          ]}
        />
        {children}
      </SettingsLayout>
    </PageBody>
  );
}
