import type { LeadView } from '@/entities/lead';
import { listLeads } from '@/entities/lead/server';
import { staffNames } from '@/entities/user/server';
import type { SearchParams } from '@/shared/lib/search-params';
import { requireVerifiedViewer } from '@/shared/session';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { LeadTable } from '@/widgets/lead-table';
import { readLeadFilters } from '../model/filters';
import { ClearFilters } from './ClearFilters';

type Props = { searchParams: Promise<SearchParams> };

const EMPTY: Record<LeadView | 'all', { title: string; description: string }> =
  {
    to_call: {
      title: 'No one is waiting',
      description: 'New leads from the website appear here.',
    },
    follow_ups: {
      title: 'No follow-ups',
      description: 'Set a follow-up on a lead and it appears here.',
    },
    no_next_step: {
      title: 'Every lead has a next step',
      description: 'Leads without a follow-up date appear here.',
    },
    all: {
      title: 'No leads yet',
      description:
        'People appear here when they fill in a form, use a tool or talk to the chatbot on the website.',
    },
  };

async function LeadListPage({
  searchParams,
  view,
}: Props & { view?: LeadView }) {
  const viewer = await requireVerifiedViewer();
  const filters = readLeadFilters(await searchParams);
  const mine = view && viewer.role !== 'admin' && !filters.assigned_to;
  const params = {
    ...filters,
    ...(view && { view }),
    ...(mine && { mine: 'true' }),
  };
  const [page, staff] = await Promise.all([listLeads(params), staffNames()]);

  if (page.leads.length === 0) {
    return Object.keys(filters).length > 0 ? (
      <EmptyState
        title="No leads match these filters"
        action={<ClearFilters />}
      />
    ) : (
      <EmptyState {...EMPTY[view ?? 'all']} />
    );
  }

  return (
    <LeadTable
      first={page}
      staff={staff}
      params={params}
      grouped={view === 'follow_ups'}
    />
  );
}

export function ToCallPage(props: Props) {
  return <LeadListPage {...props} view="to_call" />;
}

export function FollowUpsPage(props: Props) {
  return <LeadListPage {...props} view="follow_ups" />;
}

export function NoNextStepPage(props: Props) {
  return <LeadListPage {...props} view="no_next_step" />;
}

export function AllLeadsPage(props: Props) {
  return <LeadListPage {...props} />;
}
