import { ProfileForm } from '@/features/profile-update';
import { requireViewer } from '@/shared/session';
import {
  SettingsCard,
  SettingsGroup,
} from '@/shared/ui/layout/SettingsSection';
import { PANELS } from '../model/copy';
import { EmailPanel } from './EmailPanel';

export async function AccountProfilePage() {
  const viewer = await requireViewer();

  return (
    <>
      <SettingsGroup heading={PANELS.profile.title}>
        <SettingsCard>
          <ProfileForm
            firstName={viewer.first_name ?? ''}
            lastName={viewer.last_name ?? ''}
            phone={viewer.phone ?? ''}
          />
        </SettingsCard>
      </SettingsGroup>

      <EmailPanel email={viewer.email} verified={viewer.verified} />
    </>
  );
}
