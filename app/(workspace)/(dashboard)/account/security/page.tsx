import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Account',
  ...NOINDEX,
};

export { AccountSecurityPage as default } from '@/views/account';
