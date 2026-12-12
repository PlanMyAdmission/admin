import { useFormatter } from 'next-intl';

import { Skeleton } from '../status/Skeleton';
import { SkeletonText } from '../status/SkeletonText';
import styles from './Composition.module.css';

export type CompositionTone =
  'accent' | 'success' | 'warning' | 'danger' | 'neutral' | 'muted';

export type CompositionPart = {
  key: string;
  label: string;
  value: number;
  tone: CompositionTone;
  previousShare?: number | null;
};

export function Composition({
  label,
  parts,
}: {
  label: string;
  parts: CompositionPart[];
}) {
  const formatter = useFormatter();
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const shareOf = (value: number) => (total > 0 ? value / total : 0);
  const percent = (value: number) => formatter.number(value, 'percent');

  return (
    <div className={styles.composition}>
      <div className={styles.bar} role="img" aria-label={label}>
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span
              key={part.key}
              className={styles.segment}
              data-tone={part.tone}
              style={{ flexGrow: part.value }}
            />
          ))}
      </div>
      <ul className={styles.legend}>
        {parts.map((part) => {
          const share = shareOf(part.value);
          const points =
            part.previousShare == null
              ? null
              : (share - part.previousShare) * 100;
          return (
            <li key={part.key} className={styles.item}>
              <span className={styles.swatch} data-tone={part.tone} />
              <span className={styles.name}>{part.label}</span>
              <span className={styles.count}>
                {formatter.number(part.value)}
              </span>
              <span className={styles.share}>{percent(share)}</span>
              {points != null && (
                <span className={styles.change}>
                  {formatter.number(points, 'points')} pts
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CompositionSkeleton({ parts = 5 }: { parts?: number }) {
  return (
    <div className={styles.composition} aria-hidden="true">
      <Skeleton height="var(--space-3)" radius="var(--radius-ui)" />
      <ul className={styles.legend}>
        {Array.from({ length: parts }, (_, index) => (
          <li key={index} className={styles.item}>
            <SkeletonText width="10rem" size="small" />
          </li>
        ))}
      </ul>
    </div>
  );
}
