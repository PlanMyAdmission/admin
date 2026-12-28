'use client';

import { captureException } from '@sentry/nextjs';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { PanelButton } from '@/shared/ui/action/PanelButton';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { PageBody, SiteHeader } from '@/widgets/app-shell';

const SECTIONS: Record<string, { title: string; subject: string }> = {
  overview: { title: 'Overview', subject: 'the overview' },
  leads: { title: 'Leads', subject: 'leads' },
  reports: { title: 'Reports', subject: 'reports' },
  results: { title: 'AI results', subject: 'AI results' },
  team: { title: 'Team', subject: 'the team' },
  account: { title: 'Account', subject: 'your account' },
};

export function SectionErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const section = SECTIONS[usePathname().split('/')[1]];

  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <>
      <SiteHeader title={section?.title ?? 'Admin'} />
      <PageBody flush>
        <div role="alert">
          <EmptyState
            title={`Unable to load ${section?.subject ?? 'this page'}`}
            description="The rest of the admin still works. Try again in a moment."
            action={
              <PanelButton size="small" onClick={retry}>
                Try again
              </PanelButton>
            }
          />
        </div>
      </PageBody>
    </>
  );
}
