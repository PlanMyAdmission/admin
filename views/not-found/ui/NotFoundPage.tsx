import type { Metadata } from 'next';

import { HOME_PATH } from '@/shared/config/site';
import { NOINDEX } from '@/shared/lib/seo';
import { LinkButton } from '@/shared/ui/action/LinkButton';
import { AuthShell, StatusActions, StatusCode } from '@/widgets/auth-shell';

export const metadata: Metadata = NOINDEX;

export function NotFoundPage() {
  return (
    <AuthShell
      badge={<StatusCode code="404" />}
      title="This page does not exist"
      lede="The link may be out of date, or the page has moved. Nothing has been lost."
    >
      <StatusActions>
        <LinkButton href={HOME_PATH} variant="primary">
          Back to the admin
        </LinkButton>
        <LinkButton href="/">Sign in</LinkButton>
      </StatusActions>
    </AuthShell>
  );
}
