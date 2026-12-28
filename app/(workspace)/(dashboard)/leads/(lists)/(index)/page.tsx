import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Leads to call',
  ...NOINDEX,
};

export { ToCallPage as default } from '@/views/leads';
