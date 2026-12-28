import { SignJWT } from 'jose';
import { NextResponse } from 'next/server';

import { callUpstream, newRequestId } from '@/shared/api/upstream';
import { duviIdentitySecret } from '@/shared/config/env';
import { freshSession, type Viewer } from '@/shared/session';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const AUDIENCE = 'duvi';
const TOKEN_TTL = '60s';

const NO_STORE = {
  'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
  pragma: 'no-cache',
} as const;

function anonymous() {
  return NextResponse.json({}, { headers: NO_STORE });
}

export async function GET() {
  const requestId = newRequestId();

  let viewer: Viewer;
  try {
    const session = await freshSession(requestId);
    if (!session) return anonymous();

    viewer = await callUpstream<Viewer>('main', {
      path: '/user/get-info',
      accessToken: session.accessToken,
      deviceId: session.deviceId,
      requestId,
    });
  } catch {
    return anonymous();
  }

  if (!viewer?.id) return anonymous();

  const identityToken = await new SignJWT({ email: viewer.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(viewer.id)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(new TextEncoder().encode(duviIdentitySecret()));

  return NextResponse.json(
    { identity_token: identityToken },
    { headers: NO_STORE },
  );
}
