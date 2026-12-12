import 'server-only';

import { callUpstream, newRequestId } from '@/shared/api/upstream';
import { readSession } from '@/shared/session';
import type { DeviceSessionPage } from '../model/device-session';

const EMPTY: DeviceSessionPage = {
  sessions: [],
  has_more: false,
  next_offset_id: null,
};

export async function listSessions(): Promise<DeviceSessionPage> {
  const session = await readSession();
  if (!session) return EMPTY;

  return callUpstream<DeviceSessionPage>('main', {
    path: '/user/sessions',
    accessToken: session.accessToken,
    deviceId: session.deviceId,
    requestId: newRequestId(),
  });
}
