import type { ComponentProps } from 'react';

import styles from './FilterSelect.module.css';

export function FilterSelect({
  boxed = false,
  ...props
}: ComponentProps<'select'> & { boxed?: boolean }) {
  return (
    <div className={styles.root} data-boxed={boxed || undefined}>
      <select {...props} />
    </div>
  );
}
