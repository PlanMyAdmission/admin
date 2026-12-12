import { Band, BandHead } from '@/shared/ui/layout/Band';
import styles from './run-report.module.css';

type Note = { title?: string; quote?: string | null; text: string };

export function Notes({ title, items }: { title: string; items: Note[] }) {
  if (items.length === 0) return null;

  return (
    <Band>
      <BandHead label={title} />
      <ul className={styles.notes}>
        {items.map((item, index) => (
          <li key={index}>
            {item.title && <span className={styles.term}>{item.title}</span>}
            {item.quote && <q>{item.quote}</q>}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </Band>
  );
}
