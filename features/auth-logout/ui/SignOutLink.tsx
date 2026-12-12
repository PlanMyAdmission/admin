'use client';

import { useSignOut } from '../model/use-sign-out';

export function SignOutLink({ label }: { label: string }) {
  const { signOut, pending } = useSignOut();

  return (
    <button type="button" onClick={signOut} disabled={pending}>
      {pending ? 'Signing out…' : label}
    </button>
  );
}
