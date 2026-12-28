'use client';

import { Search } from 'lucide-react';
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
  const [seen, setSeen] = useState(applied);
  const [sent, setSent] = useState(applied);
  const [pending, start] = useTransition();

  if (applied !== seen) {
    setSeen(applied);
    if (applied !== sent) {
      setSent(applied);
      setDraft(applied);
    }
  }

  useEffect(() => {
    const next = readSearchText(draft) ?? '';
    if (next === applied) return;
    const timer = setTimeout(() => {
      const query = new URLSearchParams(params.toString());
      if (next) query.set(SEARCH_PARAM, next);
      else query.delete(SEARCH_PARAM);
      setSent(next);
      start(() => router.replace(`?${query.toString()}`, { scroll: false }));
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [draft, applied, params, router]);

  return (
    <div className={styles.field}>
      <Search size={16} aria-hidden="true" />
      <Input
        type="search"
        className={styles.input}
        value={draft}
        maxLength={SEARCH_MAX}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={label}
        aria-label={label}
        aria-busy={pending || undefined}
      />
    </div>
  );
}
