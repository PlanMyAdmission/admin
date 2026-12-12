import type { CursorPage } from '@/shared/api/cursor';

export type DeviceSession = {
  id: string;
  browser: string | null;
  os: string | null;
  ip_address: string | null;
  last_used_at: string;
  created_at: string;
  is_current: boolean;
};

export type DeviceSessionPage = CursorPage & {
  sessions: DeviceSession[];
};

export function deviceLabel(session: DeviceSession): string {
  if (session.browser && session.os)
    return `${session.browser} on ${session.os}`;
  return session.browser ?? session.os ?? 'Unknown device';
}

export function isHandheld(session: DeviceSession): boolean {
  const os = session.os?.toLowerCase() ?? '';
  return os.includes('ios') || os.includes('android');
}
