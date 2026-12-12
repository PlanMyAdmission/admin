import {
  SettingRow,
  SettingsCard,
  SettingsGroup,
} from '@/shared/ui/layout/SettingsSection';
import { SkeletonControl } from '@/shared/ui/status/SkeletonControl';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import { PANELS } from '../model/copy';
import { SessionsSkeleton } from './SessionsPanel';

export function AccountProfileLoading() {
  return (
    <>
      <SettingsGroup heading={PANELS.profile.title}>
        <SettingsCard>
          <SettingRow
            label="Name"
            description={<SkeletonText width="9rem" size="small" />}
          >
            <SkeletonControl width="6.5rem" size="small" />
          </SettingRow>
          <SettingRow
            label="Phone"
            description={<SkeletonText width="7rem" size="small" />}
          />
        </SettingsCard>
      </SettingsGroup>

      <SettingsGroup heading={PANELS.email.title}>
        <SettingsCard>
          <SettingRow
            label={<SkeletonText width="13rem" size="body" />}
            description={<SkeletonText width="7rem" size="small" />}
          >
            <SkeletonText width="4.5rem" size="small" />
          </SettingRow>
          <SettingRow
            label="Change email"
            description="Email changes are handled by support."
          >
            <SkeletonControl width="7.5rem" size="small" />
          </SettingRow>
        </SettingsCard>
      </SettingsGroup>
    </>
  );
}

export function AccountSecurityLoading() {
  return (
    <>
      <SettingsGroup heading={PANELS.password.title}>
        <SettingsCard>
          <SettingRow
            label={<SkeletonText width="9rem" size="body" />}
            description={<SkeletonText width="11rem" size="small" />}
          >
            <SkeletonControl width="7.5rem" size="small" />
          </SettingRow>
        </SettingsCard>
      </SettingsGroup>
      <SessionsSkeleton />
    </>
  );
}

export function AccountAppearanceLoading() {
  return (
    <SettingsGroup heading={PANELS.theme.title}>
      <SettingsCard>
        <SettingRow description={PANELS.theme.description} />
        <SkeletonControl width="16rem" size="small" />
      </SettingsCard>
    </SettingsGroup>
  );
}
