import styles from './Count.module.css';

const COUNT_CAP = 99;

export function Count({
  value,
  highlight = false,
  title,
}: {
  value: number;
  highlight?: boolean;
  title?: string;
}) {
  if (value <= 0) return null;

  return (
    <span
      className={styles.count}
      data-highlight={highlight || undefined}
      title={title}
    >
      {value > COUNT_CAP ? `${COUNT_CAP}+` : value}
    </span>
  );
}
