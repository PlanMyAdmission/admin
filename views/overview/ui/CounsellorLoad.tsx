import Link from 'next/link';

import { Panel } from '@/shared/ui/layout/Panel';
import type { CounsellorRow } from '../model/counsellors';
import styles from './overview.module.css';

export function CounsellorLoad({ rows }: { rows: CounsellorRow[] }) {
  return (
    <Panel
      title="Counsellors right now"
      action={<Link href="/reports/counsellors">Open report</Link>}
    >
      <table className={styles.load}>
        <thead>
          <tr>
            <th scope="col">
              <span className={styles.srOnly}>Counsellor</span>
            </th>
            <th scope="col">To call</th>
            <th scope="col">Overdue</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                <Link href={row.href}>{row.name}</Link>
              </th>
              <td>{row.toCall}</td>
              <td data-late={row.overdue > 0 || undefined}>{row.overdue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
