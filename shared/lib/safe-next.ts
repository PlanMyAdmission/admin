import { SITE_URL } from '@/shared/config/site';

const ORIGIN = new URL(SITE_URL).origin;

export function safeNext(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/')) return null;
  try {
    const url = new URL(value, ORIGIN);
    return url.origin === ORIGIN ? `${url.pathname}${url.search}` : null;
  } catch {
    return null;
  }
}
