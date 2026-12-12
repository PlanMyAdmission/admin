import { ApiError } from './api-error';
import { clientIp } from './client-ip';
import { isErrorEnvelope, isSuccessEnvelope } from './envelope';
import { upstreamUrl, type Upstream } from '@/shared/config/env';

type UpstreamRequest = {
  method?: string;
  path: string;
  body?: unknown;
  accessToken?: string;
  deviceId?: string;
  requestId: string;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

const UPSTREAM_TIMEOUT_MS = 30_000;

export async function fetchUpstream(
  upstream: Upstream,
  url: string,
  init: RequestInit,
  requestId: string,
): Promise<Response> {
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), UPSTREAM_TIMEOUT_MS);
  const signal = init.signal
    ? AbortSignal.any([init.signal, deadline.signal])
    : deadline.signal;

  try {
    return await fetch(url, { ...init, signal });
  } catch {
    if (deadline.signal.aborted) {
      throw new ApiError(
        'UPSTREAM_TIMEOUT',
        `The ${upstream} service did not answer in time`,
        504,
        requestId,
      );
    }
    throw new ApiError(
      'UPSTREAM_UNREACHABLE',
      `Could not reach the ${upstream} service`,
      502,
      requestId,
    );
  } finally {
    clearTimeout(timer);
  }
}

export function newRequestId(): string {
  return crypto.randomUUID();
}

export async function buildHeaders({
  accessToken,
  deviceId,
  requestId,
  headers,
  hasBody,
}: {
  accessToken?: string;
  deviceId?: string;
  requestId: string;
  headers?: Record<string, string>;
  hasBody: boolean;
}): Promise<Headers> {
  const result = new Headers(headers);
  const ip = await clientIp();
  if (ip) result.set('x-forwarded-for', ip);
  result.set('x-request-id', requestId);
  result.set('accept', 'application/json');
  if (hasBody) result.set('content-type', 'application/json');
  if (accessToken) result.set('authorization', `Bearer ${accessToken}`);
  if (deviceId) result.set('x-device-id', deviceId);
  return result;
}

export async function callUpstream<T>(
  upstream: Upstream,
  request: UpstreamRequest,
): Promise<T> {
  const { method = 'GET', path, body, requestId } = request;
  const hasBody = body !== undefined;

  const response = await fetchUpstream(
    upstream,
    `${upstreamUrl()}${path}`,
    {
      method,
      headers: await buildHeaders({
        accessToken: request.accessToken,
        deviceId: request.deviceId,
        requestId,
        headers: request.headers,
        hasBody,
      }),
      body: hasBody ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: request.signal,
    },
    requestId,
  );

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
      parsed.error.rid || requestId,
    );
  }

  if (!response.ok) {
    throw new ApiError(
      'UPSTREAM_ERROR',
      `The ${upstream} service returned ${response.status}`,
      response.status,
      requestId,
    );
  }

  if (!isSuccessEnvelope<T>(parsed)) {
    throw new ApiError(
      'MALFORMED_RESPONSE',
      `The ${upstream} service returned an unrecognized response`,
      502,
      requestId,
    );
  }

  return parsed.data;
}
