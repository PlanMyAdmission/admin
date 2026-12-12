'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import {
  useRequest,
  type ErrorMessages,
  type RequestResult,
} from './use-request';

export function useWrite() {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const request = useRequest();
  const [saved, setSaved] = useState(false);

  async function run<T>(
    call: () => Promise<T>,
    fallbackError: string,
    messages?: ErrorMessages,
  ): Promise<RequestResult<T>> {
    setSaved(false);
    const result = await request.run(call, fallbackError, messages);
    if (result.ok) {
      setSaved(true);
      startTransition(() => router.refresh());
    }
    return result;
  }

  function fail(message: string) {
    setSaved(false);
    request.fail(message);
  }

  function touch() {
    setSaved(false);
    request.clear();
  }

  return {
    pending: request.pending || refreshing,
    saved,
    error: request.error,
    run,
    fail,
    touch,
  };
}
