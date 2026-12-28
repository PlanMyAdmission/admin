import { LEAD_STATUSES, NO_COUNSELLOR } from '@/entities/lead';
import {
  definedParams,
  pickParam,
  type SearchParams,
} from '@/shared/lib/search-params';
import { SEARCH_PARAM, readSearchText } from '@/shared/lib/search-text';
import { isUuid } from '@/shared/lib/uuid';

export const FILTER_PARAMS = [
  SEARCH_PARAM,
  'status',
  'country',
  'counsellor',
] as const;

const MAX_COUNTRY = 80;

function readCounsellor(value: SearchParams[string]): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value === NO_COUNSELLOR || isUuid(value) ? value : undefined;
}

function readCountry(value: SearchParams[string]): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.trim() && value.length <= MAX_COUNTRY ? value : undefined;
}

export function readLeadFilters(search: SearchParams): Record<string, string> {
  return definedParams({
    q: readSearchText(search.q),
    status: pickParam(search.status, LEAD_STATUSES),
    country: readCountry(search.country),
    assigned_to: readCounsellor(search.counsellor),
  });
}
