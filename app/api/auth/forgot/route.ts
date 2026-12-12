import type { NextRequest } from 'next/server';

import { fail, fromError, ok } from '@/shared/api/respond';
import { callUpstream, newRequestId } from '@/shared/api/upstream';

export async function POST(request: NextRequest) {
  const requestId = newRequestId();

  try {
    const { email } = (await request.json()) as { email?: string };
    if (!email) {
      return fail('VALIDATION_ERROR', 'Email is required', 400, requestId);
    }

    await callUpstream('main', {
      method: 'POST',
      path: '/auth/password/forgot',
      body: { email },
      requestId,
    });

    return ok({ sent: true }, requestId);
  } catch (error) {
    return fromError(error, requestId);
  }
}
