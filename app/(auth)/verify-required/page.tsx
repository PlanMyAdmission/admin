import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Verify your email',
  ...NOINDEX,
};

export { VerifyRequiredPage as default } from '@/views/verify-required';
