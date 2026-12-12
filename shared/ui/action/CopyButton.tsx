'use client';

import { Check, Copy, X } from 'lucide-react';
import { useRef, useState } from 'react';

import { IconButton } from '@/shared/ui/action/IconButton';

const FEEDBACK_MS = 1600;

const STATES = {
  idle: { label: null, Icon: Copy },
  copied: { label: 'Copied', Icon: Check },
  failed: { label: 'Could not copy', Icon: X },
} as const;

export function CopyButton({
  className,
  text,
  label,
}: {
  className?: string;
  text: string;
  label: string;
}) {
  const [state, setState] = useState<keyof typeof STATES>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function copy() {
    let next: keyof typeof STATES = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = 'failed';
    }
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState('idle'), FEEDBACK_MS);
  }

  const { label: feedback, Icon } = STATES[state];

  return (
    <IconButton
      className={className}
      label={feedback ?? label}
      onClick={() => void copy()}
    >
      <Icon aria-hidden="true" />
    </IconButton>
  );
}
