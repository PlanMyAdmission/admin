import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Leads with no next step',
  ...NOINDEX,
};

export { NoNextStepPage as default } from '@/views/leads';
