'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import { apiFetch } from '@/shared/api/browser';
import { HOME_PATH } from '@/shared/config/site';
import { Button } from '@/shared/ui/action/Button';
import { LinkButton } from '@/shared/ui/action/LinkButton';
import { AuthShell, StatusActions, StatusBadge } from '@/widgets/auth-shell';

type State = 'idle' | 'pending' | 'verified' | 'invalid';

function VerifyEmail() {
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<State>(token ? 'idle' : 'invalid');

  async function verify() {
    setState('pending');
    try {
      await apiFetch('/api/auth/verify', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      setState('verified');
    } catch {
      setState('invalid');
    }
  }

  if (state === 'verified') {
    return (
      <AuthShell
        badge={<StatusBadge tone="ok" />}
        title="Email verified"
        lede="Your account is active."
      >
        <StatusActions>
          <LinkButton href={HOME_PATH} variant="primary">
            Go to the admin
          </LinkButton>
        </StatusActions>
      </AuthShell>
    );
  }

  if (state === 'invalid') {
    return (
      <AuthShell
        badge={<StatusBadge tone="warn" />}
        title="This link is no longer valid"
        lede="It may have expired or already been used. Sign in and send a fresh one from Settings."
      >
        <StatusActions>
          <LinkButton href="/" variant="primary">
            Sign in
          </LinkButton>
        </StatusActions>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      badge={<StatusBadge tone={state === 'pending' ? 'wait' : 'ok'} />}
      title="Confirm your email"
      lede="One tap and your account is active."
    >
      <StatusActions>
        <Button
          variant="primary"
          size="large"
          block
          onClick={verify}
          pending={state === 'pending'}
        >
          {state === 'pending' ? 'Verifying…' : 'Verify my email'}
        </Button>
      </StatusActions>
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmail />
    </Suspense>
  );
}
