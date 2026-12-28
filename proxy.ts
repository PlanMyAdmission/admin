import { NextResponse, type NextRequest } from 'next/server';

import { isApiError } from '@/shared/api/api-error';
import { newRequestId } from '@/shared/api/upstream';
import { seal, unseal } from '@/shared/session/seal';
import { cookieOptions, isExpiring, rotate } from '@/shared/session/session';
import { SESSION_COOKIE } from '@/shared/session/session-types';

const PROTECTED_PREFIXES = [
  '/account',
  '/leads',
  '/overview',
  '/reports',
  '/results',
  '/team',
];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function clearedResponse(request: NextRequest, pathname: string) {
  const response = isProtected(pathname)
    ? NextResponse.redirect(new URL('/', request.url))
    : NextResponse.next();
  response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const raw = request.cookies.get(SESSION_COOKIE)?.value;

  if (!raw) {
    return isProtected(pathname)
      ? NextResponse.redirect(new URL('/', request.url))
      : NextResponse.next();
  }

  const session = await unseal(raw);
  if (!session) return clearedResponse(request, pathname);

  if (!isExpiring(session)) return NextResponse.next();

  let sealed: string;
  try {
    sealed = await seal(await rotate(session, newRequestId()));
  } catch (error) {
    if (isApiError(error) && error.isUnauthorized) {
      return clearedResponse(request, pathname);
    }
    return NextResponse.next();
  }

  request.cookies.set(SESSION_COOKIE, sealed);
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(SESSION_COOKIE, sealed, cookieOptions);
  return response;
}

export const config = {
  matcher: [
    '/((?!api|monitoring|_next/static|_next/image|healthz|opengraph-image|robots.txt|sitemap.xml|manifest.webmanifest|.*\\.png$|.*\\.ico$).*)',
  ],
};
