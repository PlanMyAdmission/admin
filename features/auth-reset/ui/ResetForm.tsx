'use client';

import { useState, type FormEvent } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { passwordError } from '@/shared/lib/password';
import { Form } from '@/shared/ui/form/Form';
import { FormError } from '@/shared/ui/form/FormError';
import { PasswordField } from '@/shared/ui/form/PasswordField';
import { SubmitButton } from '@/shared/ui/form/SubmitButton';

export function ResetForm({
  token,
  onReset,
  onInvalidToken,
}: {
  token: string;
  onReset: () => void;
  onInvalidToken: () => void;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const invalid = passwordError(password);
    if (invalid) {
      setError(invalid);
      return;
    }

    setPending(true);

    try {
      await apiFetch('/api/auth/reset', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      onReset();
    } catch (err) {
      if (isApiError(err) && err.code === 'INVALID_RESET_TOKEN') {
        onInvalidToken();
        return;
      }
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
      <PasswordField
        id="password"
        label="New password"
        autoComplete="new-password"
        placeholder="Create a password"
        value={password}
        onChange={setPassword}
        showMeter
      />
      <SubmitButton pending={pending} pendingLabel="Updating…">
        Update password
      </SubmitButton>
    </Form>
  );
}
