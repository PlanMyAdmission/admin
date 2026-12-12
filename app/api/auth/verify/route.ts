import type { NextRequest } from 'next/server';

import { fail, fromError, ok } from '@/shared/api/respond';
import { callUpstream, newRequestId } from '@/shared/api/upstream';

export async function POST(request: NextRequest) {
  const requestId = newRequestId();

  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token) {
      return fail('VALIDATION_ERROR', 'Token is required', 400, requestId);
    }

    await callUpstream('main', {
      path: `/auth/verification/verify?token=${encodeURIComponent(token)}`,
      requestId,
    });

    return ok({ verified: true }, requestId);
  } catch (error) {
    return fromError(error, requestId);
  }
}
