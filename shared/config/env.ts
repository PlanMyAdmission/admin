function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export type Upstream = 'main';

export function upstreamUrl(): string {
  return required('PMA_API_URL');
}

export function sessionSecret(): string {
  const secret = required('SESSION_SECRET');
  if (secret.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters');
  }
  return secret;
}

const CERONICA_PUBLIC_URL = 'https://ceronica.duvi.ai';

export function ceronicaPublicUrl(): string {
  return process.env.CERONICA_PUBLIC_URL ?? CERONICA_PUBLIC_URL;
}

export function ceronicaAgentId(): string | null {
  return process.env.CERONICA_AGENT_ID || null;
}

export function duviIdentitySecret(): string {
  const secret = required('DUVI_IDENTITY_SECRET');
  if (secret.length < 32) {
    throw new Error('DUVI_IDENTITY_SECRET must be at least 32 characters');
  }
  return secret;
}
