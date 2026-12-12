import { fail, fromError, ok } from '@/shared/api/respond';
import { callUpstream, newRequestId } from '@/shared/api/upstream';
import { freshSession } from '@/shared/session';

export async function POST() {
  const requestId = newRequestId();

  try {
    const session = await freshSession(requestId);
    if (!session) {
      return fail('NOT_AUTHENTICATED', 'No active session', 401, requestId);
    }

    await callUpstream('main', {
      method: 'POST',
      path: '/auth/verification/resend',
      body: {},
      accessToken: session.accessToken,
      deviceId: session.deviceId,
      requestId,
    });

    return ok({ sent: true }, requestId);
  } catch (error) {
    return fromError(error, requestId);
  }
}
