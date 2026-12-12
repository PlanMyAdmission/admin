'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { apiFetch } from '@/shared/api/browser';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import styles from './SignOutEverywhere.module.css';

export function SignOutEverywhere() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  async function signOutAll() {
    setPending(true);
    try {
      await apiFetch('/api/auth/logout-all', { method: 'POST' });
    } finally {
      router.replace('/');
      router.refresh();
    }
  }

  if (!confirming) {
    return (
      <PanelButton size="small" onClick={() => setConfirming(true)}>
        Sign out everywhere
      </PanelButton>
    );
  }

  return (
    <span className={styles.confirm}>
      <span className={styles.prompt}>This signs out this device too.</span>
      <PanelButton
        size="small"
        disabled={pending}
        onClick={() => setConfirming(false)}
      >
        Cancel
      </PanelButton>
      <PanelButton
        variant="danger"
        size="small"
        disabled={pending}
        onClick={signOutAll}
      >
        {pending ? 'Signing out…' : 'Confirm'}
      </PanelButton>
    </span>
  );
}
