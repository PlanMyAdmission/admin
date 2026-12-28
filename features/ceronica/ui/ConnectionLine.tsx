'use client';

import type { ConversationView } from '@duvi/voice-client';

import { Spinner } from '@/shared/ui/status/Spinner';
import styles from './ceronica.module.css';

export function ConnectionLine({
  view,
  holding,
  offline,
  onRetry,
}: {
  view: ConversationView;
  holding: boolean;
  offline: string;
  onRetry: () => void;
}) {
  const { phase, status, error } = view;

  if (holding) {
    return (
      <p className={styles.line} role="status">
        <Spinner />
        Reconnecting, your message will send in a moment
      </p>
    );
  }

  if (status === 'reconnecting' || phase === 'slow') {
    return (
      <p className={styles.line} role="status">
        <Spinner />
        {phase === 'slow'
          ? 'Taking longer than usual to connect'
          : 'Reconnecting'}
      </p>
    );
  }

  if (phase === 'failed' || phase === 'refused' || error) {
    return (
      <p className={styles.line} data-tone="danger" role="alert">
        {error ?? offline}
        <button className={styles.lineAction} onClick={onRetry} type="button">
          Retry
        </button>
      </p>
    );
  }

  return null;
}
