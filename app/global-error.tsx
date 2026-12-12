'use client';

import { captureException } from '@sentry/nextjs';
import { useEffect } from 'react';

import { ThemeSync } from '@/shared/ui/theme/ThemeSync';
import './tokens/index.css';
import './globals.css';
import styles from './global-error.module.css';

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <html lang="en" className={styles.root}>
      <body className={styles.body}>
        <ThemeSync />
        <title>Something went wrong | Plan My Admission Admin</title>
        <main className={styles.panel}>
          <span className={styles.code}>Error</span>
          <h1 className={styles.title}>The admin failed to load</h1>
          <p className={styles.lede}>
            The application could not start. Try again, or come back in a
            moment.
          </p>
          <button className={styles.retry} type="button" onClick={retry}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
