import type { ReactNode } from 'react';

import { NoValue } from '../status/NoValue';
import styles from './Facts.module.css';

export type Fact = { label: string; value: ReactNode };

export function Facts({ items }: { items: readonly Fact[] }) {
  return (
    <dl className={styles.facts}>
      {items.map(({ label, value }) => (
        <div key={label} className={styles.fact}>
          <dt>{label}</dt>
          <dd>{value ?? <NoValue />}</dd>
        </div>
      ))}
    </dl>
  );
}
