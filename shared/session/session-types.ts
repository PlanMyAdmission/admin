export type Session = {
  accessToken: string;
  refreshToken: string;
  deviceId: string;
  userId: string;
  accessExpiresAt: number;
};

export type SessionUser = {
  id: string;
  email: string;
  verified: boolean;
};

export type SignedIn = {
  user: SessionUser;
};

export const SESSION_COOKIE = 'pma_admin_session';

export const REFRESH_SKEW_MS = 60_000;

export const ROTATION_SHARE_MS = 30_000;

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
