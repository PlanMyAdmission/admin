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
import { DateTime } from '@/shared/ui/data/DateTime';
import { ListMore } from '@/shared/ui/data/ListMore';
import table from '@/shared/ui/data/data-table.module.css';
import { Badge } from '@/shared/ui/status/Badge';
import { TEAM_COLUMNS } from '../model/columns';
import styles from './team.module.css';

function StateBadge({ member }: { member: TeamMember }) {
  if (member.disabled) return <Badge>Disabled</Badge>;
  if (!member.verified) return <Badge tone="warning">Invited</Badge>;
  return <Badge tone="success">Active</Badge>;
}

export function TeamTable({
  first,
  params,
  viewerId,
}: {
  first: TeamPage;
  params: Record<string, string>;
  viewerId: string;
}) {
  const { items, cursor, pending, error, loadMore } = useCursorPage<
    TeamMember,
    TeamPage
  >({
    first,
    select: (page) => page.users,
    identify: (member) => member.id,
    path: (offset) =>
      `/api/main${TEAM_PATH}${cursorQuery({ cursor: offset, params })}`,
    fallbackError: 'Could not load more people. Please retry.',
  });

  return (
    <>
      <div className={`${table.scroller} ${styles.table}`}>
        <DataTable columns={TEAM_COLUMNS} caption="Team">
          <tbody>
            {items.map((member) => (
              <tr key={member.id}>
                <th scope="row" className={table.rowHead}>
                  <span className={styles.name}>{staffName(member)}</span>
                  <span className={styles.email}>{member.email}</span>
                </th>
                <td>{STAFF_ROLE_LABELS[member.role]}</td>
                <td>
                  <StateBadge member={member} />
                </td>
                <td>
                  {member.last_active_at ? (
                    <DateTime value={member.last_active_at} recent />
                  ) : (
                    'Never'
                  )}
                </td>
                <td>
                  {member.id === viewerId ? (
                    'You'
                  ) : (
                    <MemberActions member={member} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>
      <ListMore
        more={cursor !== null}
        pending={pending}
        error={error}
        onMore={() => void loadMore()}
      />
    </>
  );
}
