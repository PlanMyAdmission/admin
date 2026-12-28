'use client';

import { useEffect, useRef } from 'react';

import { PanelButton } from '@/shared/ui/action/PanelButton';
import { FormError } from '@/shared/ui/form/FormError';
import { useLeadChange, type Outcome } from '../model/use-lead-change';
import styles from './lead-update.module.css';

const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: 'talked', label: 'Talked' },
  { value: 'no_answer', label: 'No answer' },
  { value: 'later', label: 'Call tomorrow' },
];

export function CallOutcome({
  leadId,
  leadName,
  onDone,
}: {
  leadId: string;
  leadName: string;
  onDone: () => void;
}) {
  const { pending, error, call } = useLeadChange(leadId);
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    groupRef.current?.focus({ preventScroll: true });
  }, []);

  async function pick(outcome: Outcome) {
    if (await call(outcome, leadName)) onDone();
  }

  return (
    <div
      ref={groupRef}
      className={styles.outcome}
      role="group"
      tabIndex={-1}
      aria-label={`How did the call with ${leadName} go?`}
    >
      <span className={styles.question}>How did the call go?</span>
      {OUTCOMES.map(({ value, label }) => (
        <PanelButton
          key={value}
          size="small"
          disabled={pending}
          onClick={() => void pick(value)}
        >
          {label}
        </PanelButton>
      ))}
      <PanelButton
        size="small"
        variant="quiet"
        disabled={pending}
        onClick={onDone}
      >
        Cancel
      </PanelButton>
      {error && (
        <div className={styles.error}>
          <FormError message={error} />
        </div>
      )}
    </div>
  );
}
