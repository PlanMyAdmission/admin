import 'server-only';

import { cache } from 'react';

import { callAsViewer } from '@/shared/api/session-call';
import { staffName, type StaffMember } from '../model/staff';

export const listStaff = cache(async (): Promise<StaffMember[]> => {
  const { staff } = await callAsViewer<{ staff: StaffMember[] }>('/user/staff');
  return staff;
});

export async function staffNames(): Promise<Record<string, string>> {
  const staff = await listStaff();
  return Object.fromEntries(
    staff.map((member) => [member.id, staffName(member)]),
  );
}
