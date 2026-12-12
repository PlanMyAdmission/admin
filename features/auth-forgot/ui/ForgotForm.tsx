'use client';

import { useState, type FormEvent } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { FormField } from '@/shared/ui/form/FormField';
import { Form } from '@/shared/ui/form/Form';
import { FormError } from '@/shared/ui/form/FormError';
import { SubmitButton } from '@/shared/ui/form/SubmitButton';

export function ForgotForm({ onSent }: { onSent: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      await apiFetch('/api/auth/forgot', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      onSent(email);
    } catch (err) {
      setError(
        isApiError(err)
          ? err.message
          : 'Something went wrong. Please try again.',
      );
      setPending(false);
    }
  }

  return (
    <Form onSubmit={onSubmit}>
      {error && <FormError message={error} />}
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="example@example.com"
        value={email}
        onChange={setEmail}
      />
      <SubmitButton pending={pending} pendingLabel="Sending…">
        Send reset link
      </SubmitButton>
    </Form>
  );
}
