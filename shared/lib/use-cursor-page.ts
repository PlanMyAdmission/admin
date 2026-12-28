'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { apiFetch } from '@/shared/api/browser';
import { nextCursor, type CursorPage } from '@/shared/api/cursor';
import { coalesce } from './coalesce';
import { useRequest } from './use-request';

function unique<Item>(items: Item[], identify: (item: Item) => string) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const id = identify(item);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export function useCursorPage<Item, Page extends CursorPage>({
  first,
  select,
  identify,
  path,
  fallbackError,
}: {
  first: Page;
  select: (page: Page) => Item[];
  identify: (item: Item) => string;
  path: (cursor?: string) => string;
  fallbackError: string;
}) {
  const [seed, setSeed] = useState(first);
  const [items, setItems] = useState(() => select(first));
  const [cursor, setCursor] = useState(() => nextCursor(first));
  const { pending, error, run, clear } = useRequest();

  const latest = useRef({ first, select, path });
  useEffect(() => {
    latest.current = { first, select, path };
  });

  if (seed !== first) {
    setSeed(first);
    clear();
    setItems(select(first));
    setCursor(nextCursor(first));
  }

  async function loadMore() {
    if (!cursor) return;

    const page = await run(() => apiFetch<Page>(path(cursor)), fallbackError);
    if (!page.ok || latest.current.first !== first) return;

    setItems((current) =>
      unique([...current, ...select(page.value)], identify),
    );
    setCursor(nextCursor(page.value));
  }

  const flight = useRef<(() => void) | null>(null);
  useEffect(() => {
    flight.current = coalesce(async () => {
      let page: Page;
      try {
        page = await apiFetch<Page>(latest.current.path());
      } catch {
        return;
      }

      setItems(latest.current.select(page));
      setCursor(nextCursor(page));
    });
    return () => {
      flight.current = null;
    };
  }, []);

  const revalidate = useCallback(() => flight.current?.(), []);

  return {
    items,
    cursor,
    pending,
    error,
    loadMore,
    revalidate,
    update: setItems,
  };
}
