'use client';

import { Button } from '@/shared/ui/action/Button';
import { useResendVerification } from '../model/use-resend';
import styles from './ResendButton.module.css';

export function ResendButton({ compact = false }: { compact?: boolean }) {
  const { resend, status, message, cooling, remaining } =
    useResendVerification();

  const label = cooling
    ? `Resend in ${remaining}s`
    : 'Resend verification email';

  return (
    <div>
      <Button
        variant="primary"
        block={!compact}
        size={compact ? 'small' : 'default'}
        onClick={resend}
        disabled={cooling}
        pending={status === 'sending'}
      >
        {status === 'sending' ? 'Sending…' : label}
      </Button>
      {message && (
        <p
          className={styles.message}
          data-error={status === 'error' || undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
