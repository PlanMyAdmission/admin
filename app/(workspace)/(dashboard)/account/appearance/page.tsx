import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Account',
  ...NOINDEX,
};

export { AccountAppearancePage as default } from '@/views/account';
