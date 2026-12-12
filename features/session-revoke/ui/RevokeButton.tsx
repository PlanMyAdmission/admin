'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { apiFetch } from '@/shared/api/browser';
import { PanelButton } from '@/shared/ui/action/PanelButton';

export function RevokeButton({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function revoke() {
    if (pending) return;
    startTransition(async () => {
      await apiFetch(`/api/main/user/sessions/${sessionId}`, {
        method: 'DELETE',
      });
      router.refresh();
    });
  }

  return (
    <PanelButton
      variant="secondary"
      size="small"
      disabled={pending}
      onClick={revoke}
    >
      {pending ? 'Revoking…' : 'Revoke'}
    </PanelButton>
  );
}
