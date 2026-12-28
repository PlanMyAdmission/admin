import styles from './Count.module.css';

export function Count({ value, title }: { value: number; title?: string }) {
  if (value <= 0) return null;

  return (
    <span className={styles.count} title={title}>
      {value}
    </span>
  );
}
