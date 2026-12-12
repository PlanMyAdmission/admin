'use client';

import { captureException } from '@sentry/nextjs';
import { useEffect } from 'react';
import { HOME_PATH, SUPPORT_EMAIL } from '@/shared/config/site';

import { ActionButton } from '@/shared/ui/action/ActionButton';
import { LinkButton } from '@/shared/ui/action/LinkButton';
import {
  AuthShell,
  StatusActions,
  StatusCode,
  StatusNote,
} from '@/widgets/auth-shell';
import styles from './app-error.module.css';

export function AppErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <AuthShell
      badge={<StatusCode code="Error" />}
      title="Something went wrong"
      lede="This one is on us. The page failed to render, and trying again usually clears it."
    >
      <StatusActions>
        <ActionButton variant="primary" onClick={retry}>
          Try again
        </ActionButton>
        <LinkButton href={HOME_PATH}>Back to the admin</LinkButton>
      </StatusActions>

      {error.digest && (
        <StatusNote>
          Reference <span className={styles.digest}>{error.digest}</span>
          {SUPPORT_EMAIL && (
            <>
              <br />
              Quote it if you write to{' '}
              <a className={styles.support} href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            </>
          )}
        </StatusNote>
      )}
    </AuthShell>
  );
}
