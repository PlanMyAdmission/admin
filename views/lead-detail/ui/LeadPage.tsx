import { MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import {
  LEADS_HREF,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  studyLevelLabel,
  type LeadDetail,
} from '@/entities/lead';
import { getLead } from '@/entities/lead/server';
import { runHref, runOutcome } from '@/entities/tool-run';
import { listRuns } from '@/entities/tool-run/server';
import { staffName } from '@/entities/user';
import { listStaff, staffNames } from '@/entities/user/server';
import {
  CallButton,
  CallProvider,
  LeadControls,
  LeadNoteForm,
  NextStepCard,
} from '@/features/lead-update';
import { requireVerifiedViewer } from '@/shared/session';
import { ContactLink } from '@/shared/ui/action/ContactLink';
import { DateTime } from '@/shared/ui/data/DateTime';
import { Facts } from '@/shared/ui/data/Facts';
import { PageBody, SiteHeader } from '@/widgets/app-shell';
import { History } from './History';
import styles from './lead-detail.module.css';

function consentLabel({ consents }: LeadDetail): string {
  const allows = (purpose: string) =>
    consents.find((consent) => consent.purpose === purpose)?.granted;
  const contact = allows('contact');
  if (allows('marketing'))
    return contact
      ? 'Calls about this request, tips and updates'
      : 'Tips and updates';
  return contact ? 'Calls about this request' : 'Nothing';
}

export async function LeadPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  await requireVerifiedViewer();
  const lead = await getLead((await params).leadId);
  if (!lead) notFound();

  const [{ runs }, staff, names] = await Promise.all([
    listRuns({ lead_id: lead.id }),
    listStaff(),
    staffNames(),
  ]);

  return (
    <CallProvider>
      <SiteHeader
        back={{ href: LEADS_HREF, label: 'Back to leads' }}
        title={lead.name}
        note={LEAD_STATUS_LABELS[lead.status]}
        actions={
          <>
            <ContactLink
              href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
              newTab
            >
              <MessageCircle aria-hidden="true" />
              <span className={styles.whatsapp}>WhatsApp</span>
            </ContactLink>
            <CallButton lead={lead} />
          </>
        }
      />
      <PageBody flush>
        <div className={styles.lead}>
          <div className={styles.main}>
            <LeadNoteForm lead={lead} />
            <NextStepCard
              lead={lead}
              counsellor={
                lead.assigned_to && (names[lead.assigned_to] ?? 'former staff')
              }
            />
            <History
              leadName={lead.name}
              events={lead.events}
              runs={runs}
              staff={names}
            />
          </div>
          <aside className={styles.aside}>
            <section>
              <h2>Status</h2>
              <LeadControls
                lead={lead}
                staff={staff
                  .filter(
                    (member) =>
                      !member.disabled || member.id === lead.assigned_to,
                  )
                  .map((member) => ({
                    id: member.id,
                    name: staffName(member),
                  }))}
              />
            </section>
            <section>
              <h2>Study plans</h2>
              <Facts
                items={[
                  { label: 'Country', value: lead.country },
                  { label: 'Level', value: studyLevelLabel(lead.study_level) },
                  { label: 'Asked about', value: lead.topic },
                  { label: 'Intake', value: lead.intake },
                ]}
              />
            </section>
            <section>
              <h2>Contact</h2>
              <Facts
                items={[
                  { label: 'Phone', value: lead.phone },
                  {
                    label: 'Email',
                    value: lead.email && (
                      <a href={`mailto:${lead.email}`}>{lead.email}</a>
                    ),
                  },
                  { label: 'Agreed to', value: consentLabel(lead) },
                  {
                    label: 'Came from',
                    value: LEAD_SOURCE_LABELS[lead.source],
                  },
                  {
                    label: 'Arrived',
                    value: <DateTime value={lead.created_at} withTime />,
                  },
                ]}
              />
            </section>
            {runs.length > 0 && (
              <section>
                <h2>AI results</h2>
                <ul className={styles.runs}>
                  {runs.map((run) => (
                    <li key={run.id}>
                      <Link href={runHref(run.id)}>{run.title}</Link>
                      <span>{runOutcome(run)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </PageBody>
    </CallProvider>
  );
}
