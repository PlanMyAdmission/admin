'use client';

import { Check, Copy } from 'lucide-react';

import { useCopyToClipboard } from '@/shared/lib/use-copy-to-clipboard';
import { IconButton } from '../action/IconButton';
import styles from './CodeSnippet.module.css';

export function CodeSnippet({
  code,
  caption,
  label = 'Copy',
}: {
  code: string;
  caption?: string;
  label?: string;
}) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div className={styles.wrap}>
      <pre className={styles.code}>{code}</pre>
      <IconButton
        className={`${styles.copy} ${copied ? styles.copied : ''}`.trim()}
        label={copied ? 'Copied' : label}
        onClick={() => copy(code)}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </IconButton>
      <span className={styles.sr} role="status" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
      {caption && <p className={styles.caption}>{caption}</p>}
    </div>
  );
}
