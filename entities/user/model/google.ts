const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

const GOOGLE_SCOPE = 'openid email profile';

export function googleConsentUrl(
  clientId: string,
  redirectUri: string,
  next?: string,
): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: GOOGLE_SCOPE,
    access_type: 'offline',
    prompt: 'select_account',
  });
  if (next) params.set('state', next);

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}
