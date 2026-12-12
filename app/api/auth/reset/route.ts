import type { NextRequest } from 'next/server';

import { fail, fromError, ok } from '@/shared/api/respond';
import { callUpstream, newRequestId } from '@/shared/api/upstream';

export async function POST(request: NextRequest) {
  const requestId = newRequestId();

  try {
    const { token, password } = (await request.json()) as {
      token?: string;
      password?: string;
    };

    if (!token || !password) {
      return fail(
        'VALIDATION_ERROR',
        'Token and password are required',
        400,
        requestId,
      );
    }

    await callUpstream('main', {
      method: 'POST',
      path: '/auth/password/reset',
      body: { token, new_password: password },
      requestId,
    });

    return ok({ reset: true }, requestId);
  } catch (error) {
    return fromError(error, requestId);
  }
}
