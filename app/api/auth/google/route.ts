import type { NextRequest } from 'next/server';

import { callUpstream, newRequestId } from '@/shared/api/upstream';
import { fail, fromError } from '@/shared/api/respond';
import {
  completeSignIn,
  newDeviceId,
  type AuthPayload,
} from '@/shared/session';

export async function POST(request: NextRequest) {
  const requestId = newRequestId();

  try {
    const { code } = (await request.json()) as { code?: string };

    if (!code) {
      return fail(
        'VALIDATION_ERROR',
        'Authorization code is required',
        400,
        requestId,
      );
    }

    const deviceId = newDeviceId();

    const payload = await callUpstream<AuthPayload>('main', {
      method: 'POST',
      path: '/auth/oauth/google',
      body: { code },
      deviceId,
      requestId,
      headers: {
        'user-agent': request.headers.get('user-agent') ?? 'pma-admin',
      },
    });

    return completeSignIn(payload, { deviceId, requestId });
  } catch (error) {
    return fromError(error, requestId);
  }
}
