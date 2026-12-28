import {
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
} from '@/entities/lead';
import { BarsSkeleton } from '@/shared/ui/data/Bars';
import { Panel } from '@/shared/ui/layout/Panel';
import { Skeleton } from '@/shared/ui/status/Skeleton';
import { SkeletonText } from '@/shared/ui/status/SkeletonText';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { FIGURES } from '../model/figures';
import styles from './overview.module.css';

export function OverviewLoading() {
  return (
    <>
      <SiteHeader title="Overview" />
      <PageBody flush>
        <div className={styles.overview} aria-busy="true">
          <div className={styles.summary}>
            <SkeletonText width="22rem" />
          </div>
          <Panel label="Figures">
            <div className={styles.figures}>
              {FIGURES.map((figure) => (
                <div key={figure.key}>
                  {figure.label}
                  <strong>
                    <SkeletonText width="3rem" />
                  </strong>
                  <SkeletonText width="5rem" size="small" />
                </div>
              ))}
            </div>
            <div className={styles.chart}>
              <Skeleton height="12.5rem" />
            </div>
          </Panel>
          <div className={styles.two}>
            <Panel title="Where new leads are now" note="Leads">
              <BarsSkeleton
                labels={LEAD_STATUSES.map((key) => LEAD_STATUS_LABELS[key])}
              />
            </Panel>
            <Panel title="Where they came from" note="Leads">
              <BarsSkeleton
                labels={LEAD_SOURCES.map((key) => LEAD_SOURCE_LABELS[key])}
              />
            </Panel>
          </div>
        </div>
      </PageBody>
    </>
  );
}
