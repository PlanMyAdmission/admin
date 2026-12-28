import {
  FOLLOW_UPS_HREF,
  LEADS_HREF,
  NO_COUNSELLOR,
  type LeadQueue,
} from '@/entities/lead';
import { staffName, type StaffMember } from '@/entities/user';

export type CounsellorRow = {
  id: string;
  name: string;
  toCall: number;
  overdue: number;
  href: string;
};

export function counsellorRows(
  { counsellors }: LeadQueue,
  staff: StaffMember[],
): CounsellorRow[] {
  const row = (id: string | null, name: string): CounsellorRow => {
    const load = counsellors.find((entry) => entry.assigned_to === id);
    const toCall = load?.to_call ?? 0;
    const overdue = load?.overdue ?? 0;
    const list = overdue && !toCall ? FOLLOW_UPS_HREF : LEADS_HREF;
    return {
      id: id ?? NO_COUNSELLOR,
      name,
      toCall,
      overdue,
      href: `${list}?counsellor=${id ?? NO_COUNSELLOR}`,
    };
  };

  return [
    ...staff
      .map((member) => ({
        member,
        entry: row(member.id, staffName(member)),
      }))
      .filter(
        ({ member, entry }) =>
          (member.role === 'counsellor' && !member.disabled) ||
          entry.toCall + entry.overdue > 0,
      )
      .map(({ entry }) => entry)
      .sort((a, b) => a.name.localeCompare(b.name)),
    row(null, 'No one yet'),
  ];
}
