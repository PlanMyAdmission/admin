import { Band, BandHead } from '@/shared/ui/layout/Band';
import styles from './run-report.module.css';

type Note = {
  title?: string;
  detail?: string;
  quote?: string | null;
  text: string;
};

export function Notes({ title, items }: { title: string; items: Note[] }) {
  if (items.length === 0) return null;

  return (
    <Band>
      <BandHead label={title} />
      <ul className={styles.notes}>
        {items.map((item, index) => (
          <li key={index}>
            {item.title && (
              <div>
                <span className={styles.term}>{item.title}</span>
                {item.detail && (
                  <span className={styles.detail}>{item.detail}</span>
                )}
              </div>
            )}
            <div className={styles.note}>
              {item.quote && <q>{item.quote}</q>}
              <span>{item.text}</span>
            </div>
          </li>
        ))}
      </ul>
    </Band>
  );
}
