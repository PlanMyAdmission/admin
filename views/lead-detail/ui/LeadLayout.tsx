import { ChevronLeft, Phone } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { LEADS_HREF, LeadStatusBadge, leadHref } from '@/entities/lead';
import { listRuns } from '@/entities/tool-run/server';
import { SegmentTabs } from '@/shared/ui/layout/SegmentTabs';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { findLead } from '../model/find-lead';
import styles from './lead-detail.module.css';

export async function LeadLayout({
  params,
  children,
}: {
  params: Promise<{ leadId: string }>;
  children: ReactNode;
}) {
  const lead = await findLead(params);
  const { runs } = await listRuns({ lead_id: lead.id });

  return (
    <>
      <SiteHeader
        title={
          <span className={styles.title}>
            <Link
              className={styles.back}
              href={LEADS_HREF}
              aria-label="Back to leads"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </Link>
            <span className={styles.name}>{lead.name}</span>
            <LeadStatusBadge status={lead.status} />
          </span>
        }
        actions={
          <a className={styles.call} href={`tel:${lead.phone}`}>
            <Phone size={16} aria-hidden="true" />
            Call
          </a>
        }
      />
      <PageBody flush>
        <div className={styles.tabs}>
          <SegmentTabs
            label="Lead"
            base={leadHref(lead.id)}
            tabs={[
              { segment: null, label: 'History' },
              { segment: 'results', label: 'AI results', count: runs.length },
            ]}
          />
        </div>
        {children}
      </PageBody>
    </>
  );
}
