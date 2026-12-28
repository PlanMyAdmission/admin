'use client';

import {
  STAFF_ROLE_LABELS,
  TEAM_PATH,
  staffName,
  type TeamMember,
  type TeamPage,
} from '@/entities/user';
import { MemberActions } from '@/features/team-member-change';
import { cursorQuery } from '@/shared/api/cursor';
import { useCursorPage } from '@/shared/lib/use-cursor-page';
import { DataTable } from '@/shared/ui/data/DataTable';
import { ListMore } from '@/shared/ui/data/ListMore';
import table from '@/shared/ui/data/data-table.module.css';
import { NoValue } from '@/shared/ui/status/NoValue';
import { TEAM_COLUMNS } from '../model/columns';

function stateOf({ disabled, verified }: TeamMember): string | null {
  if (disabled) return 'Disabled';
  return verified ? null : 'Invited';
}

export function TeamTable({
  first,
  viewerId,
  openLeads,
}: {
  first: TeamPage;
  viewerId: string;
  openLeads: Record<string, number>;
}) {
  const { items, cursor, pending, error, loadMore } = useCursorPage<
    TeamMember,
    TeamPage
  >({
    first,
    select: (page) => page.users,
    identify: (member) => member.id,
    path: (offset) => `/api/main${TEAM_PATH}${cursorQuery({ cursor: offset })}`,
    fallbackError: 'Could not load more people. Please retry.',
  });

  return (
    <>
      <DataTable columns={TEAM_COLUMNS} caption="Team">
        <tbody>
          {items.map((member) => {
            const state = stateOf(member);
            const open = openLeads[member.id] ?? 0;
            return (
              <tr key={member.id}>
                <th scope="row">
                  <span className={table.name}>{staffName(member)}</span>
                </th>
                <td className={table.narrow}>{member.email}</td>
                <td>
                  {STAFF_ROLE_LABELS[member.role]}
                  {state && <span className={table.detail}>{state}</span>}
                </td>
                <td className={`${table.num} ${table.narrow}`}>
                  {open || member.role === 'counsellor' ? open : <NoValue />}
                </td>
                <td className={table.num}>
                  {member.id === viewerId ? (
                    <span className={table.quiet}>You</span>
                  ) : (
                    <MemberActions member={member} />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>
      <ListMore
        more={cursor !== null}
        pending={pending}
        error={error}
        onMore={() => void loadMore()}
      />
    </>
  );
}
