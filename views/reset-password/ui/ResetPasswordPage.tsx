'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import { ResetForm } from '@/features/auth-reset';
import { LinkButton } from '@/shared/ui/action/LinkButton';
import { AuthShell, StatusActions, StatusBadge } from '@/widgets/auth-shell';

type State = 'form' | 'done' | 'invalid';

function ResetPassword() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<State>(token ? 'form' : 'invalid');

  if (state === 'done') {
    return (
      <AuthShell
        badge={<StatusBadge tone="ok" />}
        title="Password updated"
        lede="You can sign in with your new password."
      >
        <StatusActions>
          <LinkButton href="/" variant="primary">
            Sign in
          </LinkButton>
        </StatusActions>
      </AuthShell>
    );
  }

  if (state === 'invalid') {
    return (
      <AuthShell
        badge={<StatusBadge tone="warn" />}
        title="This link has expired"
        lede="Reset links are valid for one hour. Request a fresh one and we will email it right away."
        alt={<Link href="/">Back to sign in</Link>}
      >
        <StatusActions>
          <LinkButton href="/forgot-password" variant="primary">
            Request a new link
          </LinkButton>
        </StatusActions>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set a new password">
      <ResetForm
        token={token}
        onReset={() => {
          setState('done');
          router.refresh();
        }}
        onInvalidToken={() => setState('invalid')}
      />
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
