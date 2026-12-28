import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Follow-ups',
  ...NOINDEX,
};

export { FollowUpsPage as default } from '@/views/leads';
