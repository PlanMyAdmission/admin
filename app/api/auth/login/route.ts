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
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return fail(
        'VALIDATION_ERROR',
        'Email and password are required',
        400,
        requestId,
      );
    }

    const deviceId = newDeviceId();

    const payload = await callUpstream<AuthPayload>('main', {
      method: 'POST',
      path: '/auth/password/login',
      body: { email, password },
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
