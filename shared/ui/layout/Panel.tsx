import type { ReactNode } from 'react';

import styles from './Panel.module.css';

export function Panel({
  title,
  label,
  note,
  action,
  children,
}: {
  title?: string;
  label?: string;
  note?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={styles.panel} aria-label={label ?? title}>
      {title && (
        <header className={styles.head}>
          <h2>{title}</h2>
          {note && <span>{note}</span>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PanelEmpty({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <p className={styles.empty}>
      <strong>{title}</strong>
      {description}
    </p>
  );
}
