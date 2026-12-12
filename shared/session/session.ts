import { cookies } from 'next/headers';

import { ApiError } from '@/shared/api/api-error';
import { callUpstream } from '@/shared/api/upstream';
import { accessTokenExpiry, seal, unseal } from './seal';
import {
  REFRESH_SKEW_MS,
  ROTATION_SHARE_MS,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  type Session,
  type SessionUser,
} from './session-types';

export type AuthPayload = {
  access_token: string;
  refresh_token?: string;
  device_id?: string;
  data?: SessionUser;
  user?: SessionUser;
};

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
};

export function newDeviceId(): string {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function sessionUserOf(payload: AuthPayload): SessionUser | undefined {
  return payload.data ?? payload.user;
}

export function sessionFrom(
  payload: AuthPayload,
  fallback: {
    deviceId: string;
    refreshToken?: string;
    userId?: string;
  },
): Session | null {
  const refreshToken = payload.refresh_token ?? fallback.refreshToken;
  const userId = sessionUserOf(payload)?.id ?? fallback.userId;

  if (!payload.access_token || !refreshToken || !userId) return null;

  return {
    accessToken: payload.access_token,
    refreshToken,
    deviceId: payload.device_id ?? fallback.deviceId,
    userId,
    accessExpiresAt: accessTokenExpiry(payload.access_token),
  };
}

export async function readSession(): Promise<Session | null> {
  const sealed = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!sealed) return null;
  return unseal(sealed);
}

export async function writeSession(session: Session): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, await seal(session), cookieOptions);
}

export async function clearSession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
}

export function isExpiring(session: Session): boolean {
  return session.accessExpiresAt - Date.now() <= REFRESH_SKEW_MS;
}

type Rotation = { result: Promise<Session>; until: number };

const ROTATIONS = Symbol.for('pma.admin.rotations');

function rotations(): Map<string, Rotation> {
  const scope = globalThis as typeof globalThis & {
    [ROTATIONS]?: Map<string, Rotation>;
  };
  scope[ROTATIONS] ??= new Map();
  return scope[ROTATIONS];
}

export function rotate(session: Session, requestId: string): Promise<Session> {
  const shared = rotations();
  const now = Date.now();
  for (const [token, rotation] of shared) {
    if (rotation.until <= now) shared.delete(token);
  }

  const running = shared.get(session.refreshToken);
  if (running) return running.result;

  const result = exchange(session, requestId);
  shared.set(session.refreshToken, {
    result,
    until: now + ROTATION_SHARE_MS,
  });
  result.catch(() => shared.delete(session.refreshToken));
  return result;
}

async function exchange(session: Session, requestId: string): Promise<Session> {
  const payload = await callUpstream<AuthPayload>('main', {
    method: 'POST',
    path: '/auth/session/refresh',
    body: { refresh_token: session.refreshToken },
    deviceId: session.deviceId,
    requestId,
  });

  const rotated = sessionFrom(payload, {
    deviceId: session.deviceId,
    refreshToken: session.refreshToken,
    userId: session.userId,
  });

  if (!rotated) {
    throw new ApiError(
      'SESSION_ROTATION_FAILED',
      'The session could not be refreshed',
      401,
      requestId,
    );
  }

  return rotated;
}

export async function freshSession(requestId: string): Promise<Session | null> {
  const session = await readSession();
  if (!session) return null;
  if (!isExpiring(session)) return session;

  try {
    const rotated = await rotate(session, requestId);
    await writeSession(rotated);
    return rotated;
  } catch {
    await clearSession();
    return null;
  }
}
