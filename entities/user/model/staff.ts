import type { CursorPage } from '@/shared/api/cursor';
import type { StaffRole } from '@/shared/session';

export const STAFF_ROLES = ['counsellor', 'admin'] as const;

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  counsellor: 'Counsellor',
  admin: 'Admin',
};

type Person = {
  email: string;
  first_name: string | null;
  last_name: string | null;
};

export type StaffMember = Person & {
  id: string;
  role: StaffRole;
  disabled: boolean;
};

export type TeamMember = StaffMember & {
  verified: boolean;
  last_active_at: string | null;
};

export type TeamPage = CursorPage & { users: TeamMember[] };

export const TEAM_PATH = '/identity/admin/users';

export function staffName(person: Person): string {
  const full = [person.first_name, person.last_name].filter(Boolean).join(' ');
  return full || person.email;
}
