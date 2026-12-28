'use client';

import { PanelButton } from '@/shared/ui/action/PanelButton';
import type { ConversationPhase } from '@duvi/voice-client';
import styles from './ceronica.module.css';

function stalledLine(phase: ConversationPhase): string | null {
  if (phase === 'failed')
    return 'Unable to connect to the chat. Check your network and try again.';
  if (phase === 'slow')
    return 'The chat is taking longer than usual to connect.';
  return null;
}

export function CeronicaConnecting({
  phase,
  reason,
  onRetry,
}: {
  phase: ConversationPhase;
  reason?: string | null;
  onRetry: () => void;
}) {
  if (phase === 'refused') {
    return (
      <div className={styles.empty}>
        <p>{reason ?? 'The chat refused the connection.'}</p>
        <PanelButton size="small" onClick={onRetry}>
          Try again
        </PanelButton>
      </div>
    );
  }

  const stalled = stalledLine(phase);

  if (stalled) {
    return (
      <div className={styles.empty}>
        <p>{stalled}</p>
        <PanelButton size="small" onClick={onRetry}>
          Try again
        </PanelButton>
      </div>
    );
  }

  return (
    <div className={styles.empty} role="status">
      <p>Connecting…</p>
    </div>
  );
}
