'use client';

import type { ConversationView } from '@duvi/voice-client';
import { Button } from '@/shared/ui/action/Button';
import styles from './ceronica.module.css';

export function HistoryControl({
  view,
  onLoad,
}: {
  view: ConversationView;
  onLoad: () => void;
}) {
  const { hasMore, loadingOlder, historyError, phase } = view;
  if (!hasMore && !loadingOlder && !historyError) return null;

  return (
    <div className={styles.history}>
      {historyError && <span role="status">{historyError}</span>}
      <Button
        size="small"
        variant="quiet"
        pending={loadingOlder}
        disabled={phase !== 'ready'}
        onClick={onLoad}
      >
        {loadingOlder
          ? 'Loading earlier messages…'
          : historyError
            ? 'Retry loading messages'
            : 'Load earlier messages'}
      </Button>
    </div>
  );
}
