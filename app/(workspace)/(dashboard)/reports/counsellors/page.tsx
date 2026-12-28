import type { Metadata } from 'next';

import { NOINDEX } from '@/shared/lib/seo';

export const metadata: Metadata = {
  title: 'Counsellor report',
  ...NOINDEX,
};

export { CounsellorReportPage as default } from '@/views/reports';
