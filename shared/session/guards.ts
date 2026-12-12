import { notFound, redirect } from 'next/navigation';

import { verifySession, type Viewer } from './dal';

export async function requireViewer(): Promise<Viewer> {
  const viewer = await verifySession();
  if (!viewer) redirect('/');
  return viewer;
}

export async function requireVerifiedViewer(): Promise<Viewer> {
  const viewer = await requireViewer();
  if (!viewer.verified) redirect('/verify-required');
  return viewer;
}

export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireVerifiedViewer();
  if (viewer.role !== 'admin') notFound();
  return viewer;
}
