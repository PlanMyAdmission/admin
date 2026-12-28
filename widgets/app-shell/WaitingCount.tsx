import { unstable_rethrow } from 'next/navigation';

import { getLeadQueue } from '@/entities/lead/server';
import styles from './AppShell.module.css';

async function readWaiting(): Promise<number> {
  try {
    return (await getLeadQueue()).to_call;
  } catch (error) {
    unstable_rethrow(error);
    return 0;
  }
}

export async function WaitingCount() {
  const waiting = await readWaiting();
  if (waiting === 0) return null;

  return (
    <span className={styles.waiting}>
      {waiting}
      <span className={styles.srOnly}> waiting for a first call</span>
    </span>
  );
}
