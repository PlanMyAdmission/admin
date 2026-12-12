export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://admin.planmyadmission.com';

export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? null;

export const GOOGLE_REDIRECT_URI = `${SITE_URL}/auth/google/callback`;
export const SITE_NAME = 'Plan My Admission Admin';
export const SITE_TITLE = 'Plan My Admission Admin';
export const SITE_DESCRIPTION =
  'The internal admin for the Plan My Admission team.';

export const MARKETING_URL = 'https://planmyadmission.com';

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? null;

export const THEME_COLOR = '#f3f6fb';
export const BACKGROUND_COLOR = '#ffffff';

export const PRIVACY_URL = `${MARKETING_URL}/privacy`;
export const TERMS_URL = `${MARKETING_URL}/terms`;

export const HOME_PATH = '/overview';
