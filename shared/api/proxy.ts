import { NextResponse, type NextRequest } from 'next/server';

import { isApiError } from './api-error';
import { isErrorEnvelope } from './envelope';
import { buildHeaders, fetchUpstream, newRequestId } from './upstream';
import { fail, fromError } from './respond';
import { upstreamUrl, type Upstream } from '@/shared/config/env';
import { clearSession, freshSession } from '@/shared/session';

const SESSION_FAILURES = new Set([
  'MISSING_AUTH',
  'INVALID_TOKEN',
  'NOT_AUTHENTICATED',
  'TOKEN_EXPIRED',
]);

function endsSession(payload: string): boolean {
  try {
    const parsed: unknown = JSON.parse(payload);
    return isErrorEnvelope(parsed)
      ? SESSION_FAILURES.has(parsed.error.code)
      : true;
  } catch {
    return true;
  }
}

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
  'cookie',
  'set-cookie',
]);

function forwardableHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {};
  request.headers.forEach((value, name) => {
    if (!HOP_BY_HOP.has(name.toLowerCase())) headers[name] = value;
  });
  delete headers['authorization'];
  delete headers['x-device-id'];
  delete headers['origin'];
  delete headers['referer'];
  return headers;
}

export function createProxy(upstream: Upstream) {
  return async function handler(
    request: NextRequest,
    context: { params: Promise<{ path?: string[] }> },
  ): Promise<NextResponse> {
    const requestId = newRequestId();

    try {
      const session = await freshSession(requestId);
      if (!session) {
        return fail('NOT_AUTHENTICATED', 'No active session', 401, requestId);
      }

      const { path = [] } = await context.params;
      const search = request.nextUrl.search;
      const target = `${upstreamUrl()}/${path.join('/')}${search}`;

      const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
      const body = hasBody ? await request.arrayBuffer() : undefined;

      const response = await fetchUpstream(
        upstream,
        target,
        {
          method: request.method,
          headers: await buildHeaders({
            accessToken: session.accessToken,
            deviceId: session.deviceId,
            requestId,
            headers: forwardableHeaders(request),
            hasBody: false,
          }),
          body: body && body.byteLength > 0 ? body : undefined,
          cache: 'no-store',
          redirect: 'manual',
        },
        requestId,
      );

      const headers = new Headers();
      const contentType = response.headers.get('content-type');
      if (contentType) headers.set('content-type', contentType);
      headers.set('x-request-id', requestId);

      if (response.status === 401) {
        const payload = await response.text();
        if (endsSession(payload)) await clearSession();
        return new NextResponse(payload, {
          status: response.status,
          headers,
        }) as NextResponse;
      }

      return new NextResponse(response.body, {
        status: response.status,
        headers,
      }) as NextResponse;
    } catch (error) {
      if (isApiError(error) && error.isUnauthorized) {
        await clearSession();
      }
      return fromError(error, requestId);
    }
  };
}
