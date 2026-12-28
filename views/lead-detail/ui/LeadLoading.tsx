import { LEADS_HREF } from '@/entities/lead';
import { Facts } from '@/shared/ui/data/Facts';
import { Skeleton } from '@/shared/ui/status/Skeleton';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import styles from './lead-detail.module.css';

const SECTIONS = [
  { title: 'Status', labels: ['Stage', 'Counsellor'] },
  {
    title: 'Study plans',
    labels: ['Country', 'Level', 'Asked about', 'Intake'],
  },
  {
    title: 'Contact',
    labels: ['Phone', 'Email', 'Agreed to', 'Came from', 'Arrived'],
  },
];

const EVENTS = ['55%', '40%', '65%', '45%'];

export function LeadLoading() {
  return (
    <>
      <SiteHeader
        back={{ href: LEADS_HREF, label: 'Back to leads' }}
        title={<SkeletonText width="9rem" size="small" />}
      />
      <PageBody flush>
        <div className={styles.lead} aria-busy="true">
          <div className={styles.main}>
            <Skeleton height="8rem" radius="var(--radius-panel)" />
            <Skeleton height="4rem" radius="var(--radius-panel)" />
            <div>
              {EVENTS.map((width) => (
                <div className={styles.event} key={width}>
                  <Skeleton width="1rem" />
                  <SkeletonText width={width} size="small" />
                </div>
              ))}
            </div>
          </div>
          <aside className={styles.aside}>
            {SECTIONS.map(({ title, labels }) => (
              <section key={title}>
                <h2>{title}</h2>
                <Facts
                  items={labels.map((label) => ({
                    label,
                    value: <SkeletonText width="7rem" size="small" />,
                  }))}
                />
              </section>
            ))}
          </aside>
        </div>
      </PageBody>
    </>
  );
}
