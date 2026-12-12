import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type ReactNode,
} from 'react';
import { Skeleton } from '../status/Skeleton';
import { SkeletonText } from '../status/SkeletonText';
import styles from './field.module.css';

type ControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false';
};

export function Field({
  label,
  htmlFor,
  hint,
  error,
  action,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string | null;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const description = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(' ');
  const heading = htmlFor ? (
    <label className={styles.label} htmlFor={htmlFor}>
      {label}
    </label>
  ) : (
    <span className={styles.label}>{label}</span>
  );
  return (
    <div className={styles.field}>
      {action ? (
        <div className={styles.labelRow}>
          {heading}
          {action}
        </div>
      ) : (
        heading
      )}
      {Children.map(children, (child) => {
        if (
          !htmlFor ||
          !isValidElement<ControlProps>(child) ||
          child.props.id !== htmlFor
        )
          return child;
        return cloneElement(child, {
          'aria-describedby':
            [child.props['aria-describedby'], description]
              .filter(Boolean)
              .join(' ') || undefined,
          'aria-invalid': error ? true : child.props['aria-invalid'],
        });
      })}
      {hint && (
        <span id={`${id}-hint`} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldHint({ children }: { children: ReactNode }) {
  return <span className={styles.hint}>{children}</span>;
}

export function FieldSkeleton({
  label = '6rem',
  control = 'var(--layout-control-height-compact)',
}: {
  label?: string;
  control?: string;
}) {
  return (
    <div className={styles.field}>
      <SkeletonText width={label} size="small" />
      <Skeleton height={control} radius="var(--radius-control)" />
    </div>
  );
}
