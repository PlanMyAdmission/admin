'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';

import {
  SEARCH_MAX,
  SEARCH_PARAM,
  readSearchText,
} from '@/shared/lib/search-text';
import { Input } from '@/shared/ui/field/Input';
import styles from './SearchField.module.css';

const SETTLE_MS = 300;

export function SearchField({ label }: { label: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const applied = readSearchText(params.get(SEARCH_PARAM)) ?? '';
  const [draft, setDraft] = useState(applied);
  const [pending, start] = useTransition();

  useEffect(() => {
    const next = readSearchText(draft) ?? '';
    if (next === applied) return;
    const timer = setTimeout(() => {
      const query = new URLSearchParams(params.toString());
      if (next) query.set(SEARCH_PARAM, next);
      else query.delete(SEARCH_PARAM);
      start(() => router.replace(`?${query.toString()}`, { scroll: false }));
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [draft, applied, params, router]);

  return (
    <Input
      type="search"
      className={styles.field}
      value={draft}
      maxLength={SEARCH_MAX}
      onChange={(event) => setDraft(event.target.value)}
      placeholder={label}
      aria-label={label}
      aria-busy={pending || undefined}
    />
  );
}
