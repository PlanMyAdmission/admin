import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Document reviews',
  ...NOINDEX,
};

export { DocumentReviewsPage as default } from '@/views/results';
