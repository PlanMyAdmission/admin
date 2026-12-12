import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Account',
  ...NOINDEX,
};

export { AccountProfilePage as default } from '@/views/account';
