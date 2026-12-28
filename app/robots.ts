import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/shared/config/site';

const disallow = [
  '/api/',
  '/account',
  '/leads',
  '/overview',
  '/reports',
  '/results',
  '/team',
  '/auth/',
  '/forgot-password',
  '/reset-password',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'PerplexityBot',
          'Google-Extended',
          'CCBot',
        ],
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
