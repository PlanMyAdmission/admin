'use client';

import Link from 'next/link';
import { useState } from 'react';

import { ForgotForm } from '@/features/auth-forgot';
import { AuthShell, StatusBadge } from '@/widgets/auth-shell';

export function ForgotPasswordFlow() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return (
      <AuthShell
        badge={<StatusBadge tone="ok" />}
        title="Check your inbox"
        lede={`If an account exists for ${sentTo}, we have sent a reset link. It expires in one hour.`}
        alt={<Link href="/">Back to sign in</Link>}
      />
    );
  }

  return (
    <AuthShell
      title="Reset your password"
      lede="We will email you a link to set a new one."
      alt={<Link href="/">Back to sign in</Link>}
    >
      <ForgotForm onSent={setSentTo} />
    </AuthShell>
  );
}
