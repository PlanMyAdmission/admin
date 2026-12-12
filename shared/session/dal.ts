import { cache } from 'react';

import { callUpstream, newRequestId } from '@/shared/api/upstream';
import { readSession } from './session';

export type StaffRole = 'admin' | 'counsellor';

export type Viewer = {
  id: string;
  email: string;
  phone: string | null;
  verified: boolean;
  first_name: string | null;
  last_name: string | null;
  image: string | null;
  role: StaffRole;
  created_at: string;
};

export const verifySession = cache(async (): Promise<Viewer | null> => {
  const session = await readSession();
  if (!session) return null;

  try {
    return await callUpstream<Viewer>('main', {
      path: '/user/get-info',
      accessToken: session.accessToken,
      deviceId: session.deviceId,
      requestId: newRequestId(),
    });
  } catch {
    return null;
  }
});

export function displayName(viewer: Viewer): string {
  const full = [viewer.first_name, viewer.last_name].filter(Boolean).join(' ');
  return full || viewer.email.split('@')[0];
}

export function initialsOf(viewer: Viewer): string {
  const first = viewer.first_name?.trim()?.[0];
  const last = viewer.last_name?.trim()?.[0];
  if (first && last) return (first + last).toUpperCase();
  if (first) return first.toUpperCase();

  const local = viewer.email.split('@')[0] ?? '';
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] ?? '?').slice(0, 2).toUpperCase();
}
