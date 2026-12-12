import { listSessions } from '@/entities/user/server';
import { SignOutEverywhere } from '@/features/session-revoke';
import {
  SettingRow,
  SettingsCard,
  SettingsGroup,
} from '@/shared/ui/layout/SettingsSection';
import { SkeletonControl } from '@/shared/ui/status/SkeletonControl';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import { PANELS } from '../model/copy';
import { SessionList } from './SessionList';

export function SessionsSkeleton() {
  return (
    <SettingsGroup heading={PANELS.sessions.title}>
      <SettingsCard>
        {[0, 1, 2].map((row) => (
          <SettingRow
            key={row}
            label={<SkeletonText width="9rem" size="body" />}
            description={<SkeletonText width="11rem" size="small" />}
          >
            <SkeletonControl width="5rem" size="small" />
          </SettingRow>
        ))}
      </SettingsCard>
    </SettingsGroup>
  );
}

export async function SessionsPanel() {
  const first = await listSessions();

  return (
    <SettingsGroup
      heading={PANELS.sessions.title}
      action={<SignOutEverywhere />}
    >
      <SessionList first={first} />
    </SettingsGroup>
  );
}
