import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'University matches',
  ...NOINDEX,
};

export { UniversityMatchesPage as default } from '@/views/results';
