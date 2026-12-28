'use client';

import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { ThinkingPart } from '@duvi/voice-client';

import { Markdown } from '../data/Markdown';
import styles from './Thinking.module.css';

function labelFor(active: boolean, durationMs: number | undefined) {
  if (active) return 'Thinking';
  if (durationMs === undefined) return 'Thought';
  return `Thought for ${Math.max(1, Math.round(durationMs / 1000))} s`;
}

export function Thinking({
  parts,
  active,
  durationMs,
}: {
  parts: ThinkingPart[];
  active: boolean;
  durationMs?: number;
}) {
  const [chosen, setChosen] = useState<boolean | null>(null);
  const open = chosen ?? active;

  return (
    <div className={styles.thinking} data-active={active}>
      <button
        aria-expanded={open}
        className={styles.toggle}
        onClick={() => setChosen(!open)}
        type="button"
      >
        <ChevronRight aria-hidden className={styles.caret} />
        <span className={styles.label}>{labelFor(active, durationMs)}</span>
      </button>
      {open && (
        <div className={styles.body}>
          {parts.map((part) => (
            <Markdown key={part.part}>{part.text}</Markdown>
          ))}
        </div>
      )}
    </div>
  );
}
