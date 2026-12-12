import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Overview',
  ...NOINDEX,
};

export { OverviewPage as default } from '@/views/overview';
