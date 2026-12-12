import {
  RUN_STATUSES,
  RUN_STATUS_LABELS,
  TOOLS,
  TOOL_LABELS,
} from '@/entities/tool-run';
import { listRuns } from '@/entities/tool-run/server';
import {
  definedParams,
  pickParam,
  type SearchParams,
} from '@/shared/lib/search-params';
import { requireVerifiedViewer } from '@/shared/session';
import { ParamSelect } from '@/shared/ui/field/ParamSelect';
import { EmptyState } from '@/shared/ui/layout/EmptyState';
import { Filters } from '@/shared/ui/layout/Filters';
import listPage from '@/shared/ui/layout/list-page.module.css';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { RunTable } from './RunTable';

export async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireVerifiedViewer();
  const search = await searchParams;
  const params = definedParams({
    tool: pickParam(search.tool, TOOLS),
    status: pickParam(search.status, RUN_STATUSES),
    unlocked: pickParam(search.opened, ['true', 'false']),
  });
  const page = await listRuns(params);
  const filtered = Object.keys(params).length > 0;

  return (
    <>
      <SiteHeader title="AI results" />
      <PageBody flush>
        <div className={listPage.page}>
          <Filters>
            <ParamSelect
              name="tool"
              label="Tool"
              any="Both tools"
              options={TOOLS.map((value) => ({
                value,
                label: TOOL_LABELS[value],
              }))}
            />
            <ParamSelect
              name="status"
              label="State"
              any="Any state"
              options={RUN_STATUSES.map((value) => ({
                value,
                label: RUN_STATUS_LABELS[value],
              }))}
            />
            <ParamSelect
              name="opened"
              label="Full report"
              any="Opened or not"
              options={[
                { value: 'true', label: 'Full report opened' },
                { value: 'false', label: 'Not opened' },
              ]}
            />
          </Filters>
          <section aria-label="AI results">
            {page.runs.length === 0 ? (
              <EmptyState
                title={
                  filtered ? 'No results match these filters' : 'No results yet'
                }
                description={
                  filtered
                    ? 'Clear a filter to see more.'
                    : 'Document reviews and university matches from the website appear here.'
                }
              />
            ) : (
              <RunTable first={page} params={params} />
            )}
          </section>
        </div>
      </PageBody>
    </>
  );
}
