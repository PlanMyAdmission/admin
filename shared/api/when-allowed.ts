import 'server-only';

import { isApiError } from './api-error';

export async function whenAllowed<T>(
  load: () => Promise<T>,
): Promise<T | null> {
  try {
    return await load();
  } catch (err) {
    if (isApiError(err) && err.isForbidden) return null;
    throw err;
  }
}
