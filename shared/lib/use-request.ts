'use client';

import { useRef, useState } from 'react';

import { isApiError } from '@/shared/api/api-error';

export type RequestResult<T> = { ok: true; value: T } | { ok: false };

export type ErrorMessages = Readonly<Record<string, string>>;

export function useRequest() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  async function run<T>(
    call: () => Promise<T>,
    fallbackError: string,
    messages?: ErrorMessages,
  ): Promise<RequestResult<T>> {
    if (busy.current) return { ok: false };
    busy.current = true;
    setPending(true);
    setError(null);

    try {
      return { ok: true, value: await call() };
    } catch (err) {
      setError(
        isApiError(err) ? (messages?.[err.code] ?? err.message) : fallbackError,
      );
      return { ok: false };
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return {
    pending,
    error,
    run,
    fail: (message: string) => setError(message),
    clear: () => setError(null),
  };
}
