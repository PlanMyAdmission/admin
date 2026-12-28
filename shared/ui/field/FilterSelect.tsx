import type { ComponentProps } from 'react';

import styles from './FilterSelect.module.css';

export function FilterSelect({
  boxed = false,
  wide = false,
  ...props
}: ComponentProps<'select'> & { boxed?: boolean; wide?: boolean }) {
  return (
    <div
      className={styles.root}
      data-boxed={boxed || undefined}
      data-wide={wide || undefined}
    >
      <select {...props} />
    </div>
  );
}
