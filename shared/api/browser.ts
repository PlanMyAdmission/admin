import { ApiError } from './api-error';
import { isErrorEnvelope, isSuccessEnvelope } from './envelope';

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  let parsed: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (isErrorEnvelope(parsed)) {
    throw new ApiError(
      parsed.error.code,
      parsed.error.message,
      response.status,
      parsed.error.rid,
    );
  }

  if (!response.ok || !isSuccessEnvelope<T>(parsed)) {
    throw new ApiError(
      'UNEXPECTED_RESPONSE',
      'Something went wrong. Please try again.',
      response.status,
      '',
    );
  }

  return parsed.data;
}
