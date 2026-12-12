import { Suspense } from 'react';

import { SignOutThisDevice } from '@/features/auth-logout';
import { PasswordChangeForm } from '@/features/password-change';
import {
  SettingsCard,
  SettingsGroup,
} from '@/shared/ui/layout/SettingsSection';
import { PANELS } from '../model/copy';
import { SessionsPanel, SessionsSkeleton } from './SessionsPanel';
import styles from './account.module.css';

export function AccountSecurityPage() {
  return (
    <>
      <SettingsGroup heading={PANELS.password.title}>
        <SettingsCard>
          <PasswordChangeForm />
        </SettingsCard>
      </SettingsGroup>

      <Suspense fallback={<SessionsSkeleton />}>
        <SessionsPanel />
      </Suspense>
      <SettingsGroup heading="This device">
        <SettingsCard>
          <div className={styles.signOut}>
            <span>Sign out of this session</span>
            <SignOutThisDevice />
          </div>
        </SettingsCard>
      </SettingsGroup>
    </>
  );
}
