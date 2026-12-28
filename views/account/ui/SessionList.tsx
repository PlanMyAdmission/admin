'use client';

import { Monitor, Smartphone } from 'lucide-react';

import {
  deviceLabel,
  isHandheld,
  type DeviceSession,
  type DeviceSessionPage,
} from '@/entities/user';
import { SignOutThisDevice } from '@/features/auth-logout';
import { RevokeButton } from '@/features/session-revoke';
import { cursorQuery } from '@/shared/api/cursor';
import { useCursorPage } from '@/shared/lib/use-cursor-page';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { DateTime } from '@/shared/ui/data/DateTime';
import { SettingRow, SettingsCard } from '@/shared/ui/layout/SettingsSection';
import { Callout } from '@/shared/ui/status/Callout';
import styles from './account.module.css';

export function SessionList({ first }: { first: DeviceSessionPage }) {
  const {
    items: sessions,
    cursor,
    pending,
    error,
    loadMore,
  } = useCursorPage<DeviceSession, DeviceSessionPage>({
    first,
    select: (page) => page.sessions,
    identify: (session) => session.id,
    path: (offset) =>
      `/api/main/user/sessions${cursorQuery({ cursor: offset })}`,
    fallbackError: 'Could not load more devices. Please retry.',
  });

  return (
    <>
      <SettingsCard scroll>
        {sessions.length === 0 ? (
          <SettingRow description="No devices are signed in." />
        ) : (
          sessions.map((session) => (
            <SettingRow
              key={session.id}
              label={
                <span className={styles.deviceName}>
                  <span className={styles.deviceIcon}>
                    {isHandheld(session) ? (
                      <Smartphone size={14} />
                    ) : (
                      <Monitor size={14} />
                    )}
                  </span>
                  {deviceLabel(session)}
                  {session.is_current && (
                    <span className={styles.thisDevice}>This device</span>
                  )}
                </span>
              }
              description={
                <span className={styles.deviceMeta}>
                  <span className={styles.deviceAddress}>
                    {session.ip_address ?? 'Unknown address'}
                  </span>
                  <span className={styles.separator} aria-hidden="true" />
                  <span className={styles.when}>
                    <DateTime value={session.last_used_at} recent />
                  </span>
                </span>
              }
            >
              {session.is_current ? (
                <SignOutThisDevice />
              ) : (
                <RevokeButton sessionId={session.id} />
              )}
            </SettingRow>
          ))
        )}
      </SettingsCard>

      {error && (
        <Callout
          tone="danger"
          title="Devices could not be loaded"
          detail={error}
        />
      )}

      {cursor && (
        <div className={styles.foot}>
          <span role="status">
            {sessions.length} {sessions.length === 1 ? 'device' : 'devices'}
          </span>
          <PanelButton
            variant="quiet"
            size="small"
            disabled={pending}
            onClick={() => void loadMore()}
          >
            {pending ? 'Loading…' : error ? 'Retry' : 'Load more'}
          </PanelButton>
        </div>
      )}
    </>
  );
}
