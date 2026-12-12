import Link from 'next/link';
import type { ReactNode } from 'react';

import { Badge } from '../status/Badge';
import styles from './Row.module.css';

export function RowList({ children }: { children: ReactNode }) {
  return <div className={styles.lines}>{children}</div>;
}

export function Row({
  href,
  mark,
  name,
  detail,
  issue,
  inactive,
  mono,
  children,
}: {
  href?: string;
  mark: ReactNode;
  name: string;
  detail: ReactNode;
  issue?: string | null;
  inactive?: string | null;
  mono?: boolean;
  children?: ReactNode;
}) {
  const content = (
    <>
      {mark}
      <span className={styles.lineMain}>
        <span className={styles.lineTop}>
          <span className={styles.lineName} data-mono={mono || undefined}>
            {name}
          </span>
          {issue && <Badge tone="warning">{issue}</Badge>}
          {inactive && <Badge>{inactive}</Badge>}
        </span>
        <span className={styles.lineMeta}>{detail}</span>
      </span>
      {children && <span className={styles.lineEnd}>{children}</span>}
    </>
  );

  if (href) {
    return (
      <Link
        className={styles.line}
        data-inactive={inactive ? true : undefined}
        href={href}
      >
        {content}
      </Link>
    );
  }

  return (
    <div className={styles.line} data-inactive={inactive ? true : undefined}>
      {content}
    </div>
  );
}
