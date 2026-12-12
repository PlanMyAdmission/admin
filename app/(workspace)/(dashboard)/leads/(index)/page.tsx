import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Leads',
  ...NOINDEX,
};

export { LeadsPage as default } from '@/views/leads';
