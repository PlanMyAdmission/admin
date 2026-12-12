'use client';

import { useRef } from 'react';

import { useWhenVisible } from '@/shared/lib/use-when-visible';
import { Button } from '@/shared/ui/action/Button';
import styles from './ListMore.module.css';

export function ListMore({
  more,
  pending,
  error,
  onMore,
}: {
  more: boolean;
  pending: boolean;
  error: string | null;
  onMore: () => void;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  useWhenVisible(sentinel, onMore, more && !pending && !error);

  if (!more && !error) return null;

  return (
    <div ref={sentinel} className={styles.more} role="status">
      {error ? (
        <>
          <span className={styles.error}>{error}</span>
          <Button size="small" onClick={onMore}>
            Retry
          </Button>
        </>
      ) : (
        pending && 'Loading…'
      )}
    </div>
  );
}
