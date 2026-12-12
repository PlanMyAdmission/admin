import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Reset your password',
  ...NOINDEX,
};

export { ForgotPasswordPage as default } from '@/views/forgot-password';
