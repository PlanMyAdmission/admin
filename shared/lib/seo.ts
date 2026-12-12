import type { Metadata } from 'next';

import {
  MARKETING_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from '@/shared/config/site';

const organizationId = `${MARKETING_URL}/#organization`;

export const NOINDEX: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export const signInJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: { '@id': organizationId },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${SITE_URL}/#webapp`,
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: 'BusinessApplication',
    browserRequirements: 'Requires JavaScript.',
    operatingSystem: 'Web',
    publisher: { '@id': organizationId },
    description: SITE_DESCRIPTION,
    offers: { '@type': 'Offer', category: 'SaaS' },
  },
];
