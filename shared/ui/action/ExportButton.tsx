'use client';

import { Check, Download, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Spinner } from '@/shared/ui/status/Spinner';
import styles from './export-button.module.css';

type ExportState = 'idle' | 'busy' | 'done' | 'failed';

const SETTLE_MS = 3000;

export function ExportButton({
  label,
  run,
  doneLabel,
}: {
  label: string;
  run: () => Promise<void>;
  doneLabel?: string;
}) {
  const [state, setState] = useState<ExportState>('idle');

  useEffect(() => {
    if (state !== 'done' && state !== 'failed') return;
    const timer = setTimeout(() => setState('idle'), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [state]);

  async function start() {
    if (state === 'busy') return;
    setState('busy');
    try {
      await run();
      setState(doneLabel ? 'done' : 'idle');
    } catch {
      setState('failed');
    }
  }

  return (
    <button
      type="button"
      className={styles.button}
      data-state={state}
      aria-label={label}
      title={label}
      aria-busy={state === 'busy' || undefined}
      onClick={() => void start()}
    >
      {state === 'busy' && <Spinner />}
      {state === 'idle' && <Download aria-hidden="true" />}
      {state === 'done' && (
        <>
          <Check aria-hidden="true" />
          <span role="status">{doneLabel}</span>
        </>
      )}
      {state === 'failed' && (
        <>
          <X aria-hidden="true" />
          <span role="status">Export failed</span>
        </>
      )}
    </button>
  );
}
