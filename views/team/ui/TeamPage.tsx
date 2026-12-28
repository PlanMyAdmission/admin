import { getLeadQueue } from '@/entities/lead/server';
import { listTeam } from '@/entities/user/server';
import { InviteButton } from '@/features/team-invite';
import { requireAdmin } from '@/shared/session';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { TeamTable } from './TeamTable';

export async function TeamPage() {
  const viewer = await requireAdmin();
  const [page, { counsellors }] = await Promise.all([
    listTeam({}),
    getLeadQueue(),
  ]);

  return (
    <>
      <SiteHeader title="Team" actions={<InviteButton />} />
      <PageBody flush>
        <TeamTable
          first={page}
          viewerId={viewer.id}
          openLeads={Object.fromEntries(
            counsellors.map(({ assigned_to, open }) => [assigned_to, open]),
          )}
        />
      </PageBody>
    </>
  );
}
