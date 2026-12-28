import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Lead report',
  ...NOINDEX,
};

export { LeadReportPage as default } from '@/views/reports';
