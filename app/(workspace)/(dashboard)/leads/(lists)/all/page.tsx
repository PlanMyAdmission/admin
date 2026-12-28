import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'All leads',
  ...NOINDEX,
};

export { AllLeadsPage as default } from '@/views/leads';
