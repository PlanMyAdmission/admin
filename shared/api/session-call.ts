import 'server-only';

import { readSession } from '@/shared/session';
import { ApiError, isApiError } from './api-error';
import { callUpstream, newRequestId } from './upstream';

export async function callAsViewer<T>(path: string): Promise<T> {
  const requestId = newRequestId();
  const session = await readSession();
  if (!session) {
    throw new ApiError(
      'NOT_AUTHENTICATED',
      'No active session',
      401,
      requestId,
    );
  }
  return callUpstream<T>('main', {
    path,
    accessToken: session.accessToken,
    deviceId: session.deviceId,
    requestId,
  });
}

export async function findAsViewer<T>(path: string): Promise<T | null> {
  try {
    return await callAsViewer<T>(path);
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}
