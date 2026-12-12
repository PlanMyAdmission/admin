'use client';

import { ChevronLeft, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';

import { useDialog } from './use-dialog';
import styles from './Modal.module.css';

export function Modal({
  open,
  title,
  description,
  wide,
  flush,
  onBack,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  wide?: boolean;
  flush?: boolean;
  onBack?: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const dialogRef = useDialog(open);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      className={styles.dialog}
      data-flush={flush || undefined}
      data-wide={wide || undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      ref={dialogRef}
      tabIndex={-1}
    >
      <section className={styles.panel}>
        <header className={styles.head}>
          {onBack && (
            <button
              aria-label="Back"
              className={styles.back}
              onClick={onBack}
              type="button"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <div className={styles.headMain}>
            <h2 id={titleId}>{title}</h2>
            {description && <p id={descriptionId}>{description}</p>}
          </div>
          <button
            aria-label="Close"
            className={styles.close}
            onClick={onClose}
            type="button"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </header>
        {children && <div className={styles.body}>{children}</div>}
      </section>
    </dialog>
  );
}
