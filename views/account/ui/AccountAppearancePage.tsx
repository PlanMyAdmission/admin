import { ThemePicker } from '@/features/theme-pick';
import {
  SettingRow,
  SettingsCard,
  SettingsGroup,
} from '@/shared/ui/layout/SettingsSection';
import { PANELS } from '../model/copy';

export function AccountAppearancePage() {
  return (
    <SettingsGroup heading={PANELS.theme.title}>
      <SettingsCard>
        <SettingRow description={PANELS.theme.description} />
        <ThemePicker />
      </SettingsCard>
    </SettingsGroup>
  );
}
