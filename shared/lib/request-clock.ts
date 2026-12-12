import 'server-only';

import { cookies } from 'next/headers';
import { connection } from 'next/server';

import {
  FALLBACK_TIME_ZONE,
  TIME_ZONE_COOKIE,
  validTimeZone,
} from './time-zone';

export async function requestClock() {
  await connection();
  const timeZone = validTimeZone(
    (await cookies()).get(TIME_ZONE_COOKIE)?.value,
  );
  return { now: Date.now(), timeZone };
}

export async function requestTimeZone(): Promise<string> {
  return (await requestClock()).timeZone ?? FALLBACK_TIME_ZONE;
}
