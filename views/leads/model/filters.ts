import { LEAD_SOURCES, LEAD_STATUSES } from '@/entities/lead';
import { presetRange, rangeWindow, todayKey } from '@/shared/lib/date-range';
import {
  definedParams,
  pickParam,
  type SearchParams,
} from '@/shared/lib/search-params';
import { readSearchText } from '@/shared/lib/search-text';
import { isUuid } from '@/shared/lib/uuid';

export const UNASSIGNED = 'none';

const ARRIVED = ['today', 'last-7', 'last-30'] as const;

export const ARRIVED_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'last-7', label: 'Last 7 days' },
  { value: 'last-30', label: 'Last 30 days' },
] satisfies { value: (typeof ARRIVED)[number]; label: string }[];

function readCounsellor(value: SearchParams[string]): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value === UNASSIGNED || isUuid(value) ? value : undefined;
}

export function readLeadFilters(
  search: SearchParams,
  timeZone: string,
): Record<string, string> {
  const arrived = pickParam(search.arrived, ARRIVED);
  return definedParams({
    q: readSearchText(search.q),
    status: pickParam(search.status, LEAD_STATUSES),
    source: pickParam(search.source, LEAD_SOURCES),
    assigned_to: readCounsellor(search.counsellor),
    from:
      arrived &&
      rangeWindow(presetRange(arrived, todayKey(timeZone)), timeZone).from,
  });
}
