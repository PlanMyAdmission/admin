import { NextResponse } from 'next/server';

import { isApiError } from './api-error';
import { errorBody, type SuccessEnvelope } from './envelope';

export function ok<T>(data: T, rid: string, status = 200): NextResponse {
  const body: SuccessEnvelope<T> = { data, rid };
  return NextResponse.json(body, { status });
}

export function fail(
  code: string,
  message: string,
  status: number,
  rid: string,
): NextResponse {
  return NextResponse.json(errorBody(code, message, rid), { status });
}

export function fromError(error: unknown, rid: string): NextResponse {
  if (isApiError(error)) {
    return fail(error.code, error.message, error.status, error.rid || rid);
  }
  return fail('INTERNAL_ERROR', 'Internal Server Error', 500, rid);
}
