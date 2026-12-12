import type { NextResponse } from 'next/server';

import { fail, ok } from '@/shared/api/respond';
import { sessionFrom, sessionUserOf, writeSession } from './session';
import type { AuthPayload } from './session';
import type { SignedIn } from './session-types';

export async function completeSignIn(
  payload: AuthPayload,
  {
    deviceId,
    requestId,
    status,
  }: {
    deviceId: string;
    requestId: string;
    status?: number;
  },
): Promise<NextResponse> {
  const user = sessionUserOf(payload);
  const session = sessionFrom(payload, { deviceId });

  if (!session || !user) {
    return fail(
      'MALFORMED_RESPONSE',
      'Signed in but no session was returned',
      502,
      requestId,
    );
  }

  await writeSession(session);

  const signedIn: SignedIn = { user };

  return ok(signedIn, requestId, status);
}
