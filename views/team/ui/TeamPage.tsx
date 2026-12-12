import { STAFF_ROLES, STAFF_ROLE_LABELS } from '@/entities/user';
import { listTeam } from '@/entities/user/server';
import { InviteButton } from '@/features/team-invite';
import {
  definedParams,
  pickParam,
  type SearchParams,
} from '@/shared/lib/search-params';
import { readSearchText } from '@/shared/lib/search-text';
import { requireAdmin } from '@/shared/session';
import { SearchField } from '@/shared/ui/data/SearchField';
import { ParamSelect } from '@/shared/ui/field/ParamSelect';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { Filters } from '@/shared/ui/layout/Filters';
import listPage from '@/shared/ui/layout/list-page.module.css';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { TeamTable } from './TeamTable';

export async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const viewer = await requireAdmin();
  const search = await searchParams;
  const params = definedParams({
    q: readSearchText(search.q),
    role: pickParam(search.role, STAFF_ROLES),
  });
  const page = await listTeam(params);

  return (
    <>
      <SiteHeader title="Team" actions={<InviteButton />} />
      <PageBody flush>
        <div className={listPage.page}>
          <Filters>
            <SearchField label="Search name or email" />
            <ParamSelect
              name="role"
              label="Role"
              any="Any role"
              options={STAFF_ROLES.map((value) => ({
                value,
                label: STAFF_ROLE_LABELS[value],
              }))}
            />
          </Filters>
          <section aria-label="Team">
            {page.users.length === 0 ? (
              <EmptyState title="No one matches" />
            ) : (
              <TeamTable first={page} params={params} viewerId={viewer.id} />
            )}
          </section>
        </div>
      </PageBody>
    </>
  );
}
