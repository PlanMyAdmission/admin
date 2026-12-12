'use client';

import { PanelButton } from '@/shared/ui/action/PanelButton';
import { useSignOut } from '../model/use-sign-out';

export function SignOutThisDevice() {
  const { signOut, pending } = useSignOut();

  return (
    <PanelButton size="small" disabled={pending} onClick={signOut}>
      {pending ? 'Signing out…' : 'Sign out'}
    </PanelButton>
  );
}
