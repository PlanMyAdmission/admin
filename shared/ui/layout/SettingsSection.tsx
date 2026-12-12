import type { FormEventHandler, ReactNode } from 'react';
import styles from './SettingsSection.module.css';

export function SettingsLayout({
  children,
  wide,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={styles.layout} data-wide={wide || undefined}>
      {children}
    </div>
  );
}

export function SettingsTitle({
  title,
  description,
  action,
  leading,
  level: Heading = 'h1',
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  leading?: ReactNode;
  level?: 'h1' | 'h2';
}) {
  return (
    <div className={styles.titleBlock}>
      <div className={styles.titleRow}>
        {leading}
        <Heading className={styles.title}>{title}</Heading>
        {action && <span className={styles.titleAction}>{action}</span>}
      </div>
      {description && <p className={styles.titleMeta}>{description}</p>}
    </div>
  );
}

export function SettingsStack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}

export function SettingsGroup({
  heading,
  action,
  children,
}: {
  heading?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={styles.group}>
      {heading && (
        <div className={styles.groupHead}>
          <h2 className={styles.groupTitle}>{heading}</h2>
          {action && <span className={styles.groupAction}>{action}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

export function SettingsCard({
  children,
  padded,
  scroll,
  className,
}: {
  children: ReactNode;
  padded?: boolean;
  scroll?: boolean;
  className?: string;
}) {
  return (
    <div
      className={className ? `${styles.card} ${className}` : styles.card}
      data-padded={padded || undefined}
      data-scroll={scroll || undefined}
    >
      {children}
    </div>
  );
}

export function SettingRow({
  label,
  description,
  children,
  align = 'center',
  full,
}: {
  label?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  align?: 'center' | 'start';
  full?: boolean;
}) {
  return (
    <div
      className={styles.row}
      data-align={align}
      data-full={full || undefined}
    >
      {(label || description) && (
        <div className={styles.rowMain}>
          {label && <span className={styles.rowLabel}>{label}</span>}
          {description && <span className={styles.rowMeta}>{description}</span>}
        </div>
      )}
      {children && <div className={styles.rowEnd}>{children}</div>}
    </div>
  );
}

export function SettingsForm({
  onSubmit,
  children,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {children}
    </form>
  );
}

export function SettingsFoot({
  hint,
  children,
}: {
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.foot}>
      <span className={styles.footHint} role="status" aria-live="polite">
        {hint}
      </span>
      <span className={styles.footEnd}>{children}</span>
    </div>
  );
}

export function SettingsControl({ children }: { children: ReactNode }) {
  return <span className={styles.control}>{children}</span>;
}
