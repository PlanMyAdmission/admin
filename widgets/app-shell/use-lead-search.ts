'use client';

import { useEffect, useState } from 'react';

import { LEADS_PATH, type Lead, type LeadPage } from '@/entities/lead';
import { apiFetch } from '@/shared/api/browser';
import { cursorQuery } from '@/shared/api/cursor';
import { SEARCH_MIN, readSearchText } from '@/shared/lib/search-text';

const SETTLE_MS = 200;
const LIMIT = 6;

type Found = { key: string; leads: Lead[]; failed: boolean };

const NO_LEADS: Lead[] = [];

export function useLeadSearch(typed: string, mine: boolean) {
  const [found, setFound] = useState<Found | null>(null);
  const text = readSearchText(typed);
  const browsing = typed.trim() === '';
  const key = browsing ? '' : text;

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    const params: Record<string, string> = key
      ? { q: key }
      : { view: 'to_call', ...(mine && { mine: 'true' }) };
    const timer = setTimeout(
      () => {
        apiFetch<LeadPage>(
          `/api/main${LEADS_PATH}${cursorQuery({ limit: LIMIT, params })}`,
          { signal: controller.signal },
        )
          .then(({ leads }) => setFound({ key, leads, failed: false }))
          .catch(() => {
            if (!controller.signal.aborted)
              setFound({ key, leads: NO_LEADS, failed: true });
          });
      },
      key ? SETTLE_MS : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, mine]);

  const settled = key !== null && found?.key === key;

  return {
    browsing,
    leads: settled ? found.leads : NO_LEADS,
    failed: settled && found.failed,
    pending: key !== null && !settled,
    tooShort: !browsing && typed.trim().length < SEARCH_MIN,
  };
}
