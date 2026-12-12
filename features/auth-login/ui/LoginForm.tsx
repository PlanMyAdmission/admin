'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { HOME_PATH } from '@/shared/config/site';
import Link from 'next/link';

import { FormField } from '@/shared/ui/form/FormField';
import { Form } from '@/shared/ui/form/Form';
import { FormError } from '@/shared/ui/form/FormError';
import { PasswordField } from '@/shared/ui/form/PasswordField';
import { SubmitButton } from '@/shared/ui/form/SubmitButton';
import styles from '@/shared/ui/form/Form.module.css';

export function LoginForm({ next = HOME_PATH }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      router.replace(next);
      router.refresh();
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
      <PasswordField
        id="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        onChange={setPassword}
        aside={
          <Link className={styles.aside} href="/forgot-password">
            Forgot?
          </Link>
        }
      />
      <SubmitButton pending={pending} pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </Form>
  );
}
