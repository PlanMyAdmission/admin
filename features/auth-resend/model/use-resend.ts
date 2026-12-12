'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { HOME_PATH } from '@/shared/config/site';

const COOLDOWN_SECONDS = 45;

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function useResendVerification() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return undefined;
    const timer = window.setTimeout(() => setRemaining(remaining - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  async function resend() {
    if (remaining > 0 || status === 'sending') return;

    setStatus('sending');
    setMessage(null);

    try {
      await apiFetch('/api/auth/resend', { method: 'POST' });
      setStatus('sent');
      setMessage('Sent. Older links no longer work.');
      setRemaining(COOLDOWN_SECONDS);
    } catch (error) {
      if (isApiError(error) && error.code === 'ALREADY_VERIFIED') {
        router.replace(HOME_PATH);
        router.refresh();
        return;
      }
      setStatus('error');
      setMessage(
        isApiError(error) ? error.message : 'Could not send. Please try again.',
      );
    }
  }

  return { resend, status, message, cooling: remaining > 0, remaining };
}
