import { EncryptJWT, jwtDecrypt, decodeJwt } from 'jose';

import { sessionSecret } from '@/shared/config/env';
import { SESSION_MAX_AGE_SECONDS, type Session } from './session-types';

let cachedKey: Uint8Array | null = null;

async function key(): Promise<Uint8Array> {
  if (!cachedKey) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(sessionSecret()),
    );
    cachedKey = new Uint8Array(digest);
  }
  return cachedKey;
}

export async function seal(session: Session): Promise<string> {
  return new EncryptJWT({ ...session })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .encrypt(await key());
}

export async function unseal(sealed: string): Promise<Session | null> {
  try {
    const { payload } = await jwtDecrypt(sealed, await key());
    const { accessToken, refreshToken, deviceId, userId, accessExpiresAt } =
      payload as Partial<Session>;

    if (
      typeof accessToken !== 'string' ||
      typeof refreshToken !== 'string' ||
      typeof deviceId !== 'string' ||
      typeof userId !== 'string' ||
      typeof accessExpiresAt !== 'number'
    ) {
      return null;
    }

    return {
      accessToken,
      refreshToken,
      deviceId,
      userId,
      accessExpiresAt,
    };
  } catch {
    return null;
  }
}

const FALLBACK_ACCESS_TTL_MS = 14 * 60 * 1000;

export function accessTokenExpiry(accessToken: string): number {
  try {
    const { exp } = decodeJwt(accessToken);
    if (typeof exp === 'number') return exp * 1000;
  } catch {
    return Date.now() + FALLBACK_ACCESS_TTL_MS;
  }
  return Date.now() + FALLBACK_ACCESS_TTL_MS;
}
