import { CircleAlert } from 'lucide-react';
import Link from 'next/link';

import styles from './Callout.module.css';

type CalloutTone = 'info' | 'warning' | 'danger';

export function Callout({
  tone,
  title,
  detail,
  actionLabel,
  actionHref,
  band,
}: {
  tone: CalloutTone;
  title: string;
  detail?: string;
  actionLabel?: string;
  actionHref?: string;
  band?: boolean;
}) {
  return (
    <div
      className={`${styles.callout} ${styles[tone]}`}
      data-band={band || undefined}
      role="status"
    >
      <CircleAlert size={16} />
      <span className={styles.body}>
        <span className={styles.title}>{title}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      {actionLabel && actionHref && (
        <Link className={styles.action} href={actionHref}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
