import { newRequestId } from '@/shared/api/upstream';
import { fail, fromError, ok } from '@/shared/api/respond';
import {
  clearSession,
  readSession,
  rotate,
  writeSession,
} from '@/shared/session';

export const dynamic = 'force-dynamic';

export async function POST() {
  const requestId = newRequestId();

  try {
    const session = await readSession();
    if (!session) {
      return fail('NOT_AUTHENTICATED', 'No active session', 401, requestId);
    }

    try {
      const rotated = await rotate(session, requestId);
      await writeSession(rotated);
      return ok({ refreshed: true }, requestId);
    } catch (error) {
      await clearSession();
      return fromError(error, requestId);
    }
  } catch (error) {
    return fromError(error, requestId);
  }
}
