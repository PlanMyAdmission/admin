import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Signing in with Google',
  ...NOINDEX,
};

export { GoogleCallbackPage as default } from '@/views/google-callback';
