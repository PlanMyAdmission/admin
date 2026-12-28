import { HOME_PATH } from '@/shared/config/site';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { PageBody, SiteHeader } from '@/widgets/app-shell';

export function SectionNotFoundPage() {
  return (
    <>
      <SiteHeader title="Not found" />
      <PageBody flush>
        <EmptyState
          title="This page does not exist"
          description="It may have moved, or your account may not have access to it."
          action={
            <PanelButton size="small" href={HOME_PATH}>
              Go to the overview
            </PanelButton>
          }
        />
      </PageBody>
    </>
  );
}
