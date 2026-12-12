import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Set a new password',
  ...NOINDEX,
};

export { ResetPasswordPage as default } from '@/views/reset-password';
