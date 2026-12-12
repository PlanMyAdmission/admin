import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Team',
  ...NOINDEX,
};

export { TeamPage as default } from '@/views/team';
