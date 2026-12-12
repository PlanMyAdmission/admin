import {
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
} from '@/entities/lead';
import { listLeads } from '@/entities/lead/server';
import { staffNames } from '@/entities/user/server';
import { requestTimeZone } from '@/shared/lib/request-clock';
import type { SearchParams } from '@/shared/lib/search-params';
import { requireVerifiedViewer } from '@/shared/session';
import { SearchField } from '@/shared/ui/data/SearchField';
import { ParamSelect } from '@/shared/ui/field/ParamSelect';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { Filters } from '@/shared/ui/layout/Filters';
import listPage from '@/shared/ui/layout/list-page.module.css';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { LeadTable } from '@/widgets/lead-table';
import { ARRIVED_OPTIONS, UNASSIGNED, readLeadFilters } from '../model/filters';

export async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const viewer = await requireVerifiedViewer();
  const params = readLeadFilters(await searchParams, await requestTimeZone());
  const [page, staff] = await Promise.all([listLeads(params), staffNames()]);
  const filtered = Object.keys(params).length > 0;

  return (
    <>
      <SiteHeader title="Leads" />
      <PageBody flush>
        <div className={listPage.page}>
          <Filters>
            <SearchField label="Search name, phone or email" />
            <ParamSelect
              name="status"
              label="Status"
              any="Any status"
              options={LEAD_STATUSES.map((value) => ({
                value,
                label: LEAD_STATUS_LABELS[value],
              }))}
            />
            <ParamSelect
              name="source"
              label="Came from"
              any="Any source"
              options={LEAD_SOURCES.map((value) => ({
                value,
                label: LEAD_SOURCE_LABELS[value],
              }))}
            />
            <ParamSelect
              name="counsellor"
              label="Counsellor"
              any="Any counsellor"
              options={[
                { value: UNASSIGNED, label: 'No one yet' },
                { value: viewer.id, label: 'Mine' },
                ...Object.entries(staff)
                  .filter(([id]) => id !== viewer.id)
                  .map(([value, label]) => ({ value, label })),
              ]}
            />
            <ParamSelect
              name="arrived"
              label="Arrived"
              any="Any date"
              options={ARRIVED_OPTIONS}
            />
          </Filters>
          <section aria-label="Leads">
            {page.leads.length === 0 ? (
              <EmptyState
                title={
                  filtered ? 'No leads match these filters' : 'No leads yet'
                }
                description={
                  filtered
                    ? 'Try another search or clear a filter.'
                    : 'People appear here when they fill in a form or ask for a full report on the website.'
                }
              />
            ) : (
              <LeadTable first={page} staff={staff} params={params} />
            )}
          </section>
        </div>
      </PageBody>
    </>
  );
}
