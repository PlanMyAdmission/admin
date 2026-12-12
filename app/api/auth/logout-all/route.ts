import { callUpstream, newRequestId } from '@/shared/api/upstream';
import { fromError, ok } from '@/shared/api/respond';
import { clearSession, readSession } from '@/shared/session';

export async function POST() {
  const requestId = newRequestId();

  try {
    const session = await readSession();

    if (session) {
      try {
        await callUpstream('main', {
          method: 'POST',
          path: '/auth/session/logout-all',
          body: { refresh_token: session.refreshToken },
          deviceId: session.deviceId,
          requestId,
        });
      } catch {
        await clearSession();
        return ok({ loggedOut: true }, requestId);
      }
    }

    await clearSession();
    return ok({ loggedOut: true }, requestId);
  } catch (error) {
    return fromError(error, requestId);
  }
}
