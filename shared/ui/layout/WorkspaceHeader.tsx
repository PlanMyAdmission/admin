import type { ReactNode } from 'react';
import styles from './WorkspaceHeader.module.css';

export function WorkspaceHeader({
  title,
  note,
  leading,
  actions,
}: {
  title: ReactNode;
  note?: string;
  leading?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      {leading}
      <h1 className={styles.title}>
        {title}
        {note && <span className={styles.note}> {note}</span>}
      </h1>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
