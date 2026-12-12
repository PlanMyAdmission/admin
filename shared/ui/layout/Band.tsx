import Link from 'next/link';
import type { FormEventHandler, ReactNode } from 'react';

import { SkeletonControl } from '../status/SkeletonControl';
import { SkeletonText } from '../status/SkeletonText';
import styles from './Band.module.css';

export function Band({
  children,
  surface = 'section',
}: {
  children: ReactNode;
  surface?: 'section' | 'panel' | 'plain';
}) {
  return (
    <section className={styles.band} data-surface={surface}>
      {children}
    </section>
  );
}

export function BandHead({
  label,
  meta,
  badge,
  action,
}: {
  label: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={styles.head}>
      <div className={styles.headline}>
        <h2 className={styles.label}>{label}</h2>
        {badge}
        {action && <span className={styles.action}>{action}</span>}
      </div>
      {meta && <p className={styles.meta}>{meta}</p>}
    </div>
  );
}

export function BandForm({
  onSubmit,
  children,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {children}
    </form>
  );
}

export function BandFields({ children }: { children: ReactNode }) {
  return <div className={styles.form}>{children}</div>;
}

export function BandFoot({
  hint,
  children,
}: {
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.foot}>
      {hint && (
        <span className={styles.hint} role="status" aria-live="polite">
          {hint}
        </span>
      )}
      <span className={styles.footEnd}>{children}</span>
    </div>
  );
}

export function BandFootSkeleton({
  hint = '6rem',
  action = '4rem',
}: {
  hint?: string;
  action?: string | null;
}) {
  return (
    <div className={styles.foot}>
      <SkeletonText width={hint} size="meta" />
      {action && (
        <span className={styles.footEnd}>
          <SkeletonControl width={action} size="small" />
        </span>
      )}
    </div>
  );
}

export function BandLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className={styles.link} href={href}>
      {children}
    </Link>
  );
}
