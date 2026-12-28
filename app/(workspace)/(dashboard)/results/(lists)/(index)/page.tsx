import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'AI results',
  ...NOINDEX,
};

export { AllResultsPage as default } from '@/views/results';
