import { ResendButton } from '@/features/auth-resend';
import { SUPPORT_EMAIL } from '@/shared/config/site';
import { Badge } from '@/shared/ui/status/Badge';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import {
  SettingRow,
  SettingsCard,
  SettingsGroup,
} from '@/shared/ui/layout/SettingsSection';
import { PANELS } from '../model/copy';
import styles from './account.module.css';

export function EmailPanel({
  email,
  verified,
}: {
  email: string;
  verified: boolean;
}) {
  return (
    <SettingsGroup heading={PANELS.email.title}>
      <SettingsCard>
        <SettingRow
          label={<span className={styles.address}>{email}</span>}
          description={
            verified ? 'Used to sign in.' : 'Confirm this address to continue.'
          }
        >
          {verified ? (
            <Badge tone="success">Verified</Badge>
          ) : (
            <>
              <Badge tone="warning">Unverified</Badge>
              <ResendButton compact />
            </>
          )}
        </SettingRow>
        {SUPPORT_EMAIL && (
          <SettingRow
            label="Change email"
            description="Email changes are handled by support."
          >
            <PanelButton
              variant="text"
              size="small"
              href={`mailto:${SUPPORT_EMAIL}`}
            >
              Contact support
            </PanelButton>
          </SettingRow>
        )}
      </SettingsCard>
    </SettingsGroup>
  );
}
