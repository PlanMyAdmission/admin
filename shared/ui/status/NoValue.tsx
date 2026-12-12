import { EMPTY_VALUE } from '@/shared/lib/format';
import styles from './NoValue.module.css';

export function NoValue({ label = 'None' }: { label?: string }) {
  return (
    <span className={styles.none}>
      <span aria-hidden="true">{EMPTY_VALUE}</span>
      <span className={styles.sr}>{label}</span>
    </span>
  );
}
