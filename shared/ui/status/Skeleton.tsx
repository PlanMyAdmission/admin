import type { CSSProperties } from 'react';

import styles from './Skeleton.module.css';

export function Skeleton({
  width,
  height,
  radius,
}: {
  width?: string;
  height?: string;
  radius?: string;
}) {
  return (
    <span
      className={styles.skeleton}
      aria-hidden="true"
      style={
        {
          '--skeleton-width': width,
          '--skeleton-height': height,
          '--skeleton-radius': radius,
        } as CSSProperties
      }
    />
  );
}
