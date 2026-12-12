'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { HOME_PATH } from '@/shared/config/site';
import { safeNext } from '@/shared/lib/safe-next';
import type { SignedIn } from '@/shared/session';
import { LinkButton } from '@/shared/ui/action/LinkButton';
import { AuthShell, StatusActions, StatusBadge } from '@/widgets/auth-shell';

function GoogleCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const code = params.get('code');
  const denied = params.get('error');
  const next = safeNext(params.get('state')) ?? HOME_PATH;
  const [error, setError] = useState<string | null>(null);
  const exchanged = useRef(false);

  useEffect(() => {
    if (denied || !code || exchanged.current) return;
    exchanged.current = true;

    apiFetch<SignedIn>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ code }),
    })
      .then(() => {
        router.replace(next);
        router.refresh();
      })
      .catch((err: unknown) => {
        setError(
          isApiError(err)
            ? err.message
            : 'Could not finish signing in with Google.',
        );
      });
  }, [code, denied, next, router]);

  if (denied || !code || error) {
    return (
      <AuthShell
        badge={<StatusBadge tone="warn" />}
        title="Sign-in did not finish"
        lede={
          error ??
          (denied
            ? 'You cancelled the Google sign-in.'
            : 'Google did not send an authorization code.')
        }
      >
        <StatusActions>
          <LinkButton href="/" variant="primary">
            Back to sign in
          </LinkButton>
        </StatusActions>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      badge={<StatusBadge tone="ok" />}
      title="Signing you in"
      lede="Finishing up with Google."
    >
      <StatusActions>{null}</StatusActions>
    </AuthShell>
  );
}

export function GoogleCallbackPage() {
  return (
    <Suspense>
      <GoogleCallback />
    </Suspense>
  );
}
