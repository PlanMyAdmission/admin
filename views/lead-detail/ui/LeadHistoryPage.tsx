import {
  LEAD_SOURCE_LABELS,
  studyLevelLabel,
  type LeadDetail,
} from '@/entities/lead';
import { MAX_TOTAL, type ToolRun } from '@/entities/tool-run';
import { listRuns } from '@/entities/tool-run/server';
import { staffName } from '@/entities/user';
import { listStaff, staffNames } from '@/entities/user/server';
import { LeadNoteForm } from '@/features/lead-note';
import { LeadControls } from '@/features/lead-update';
import Link from 'next/link';
import { leadHref } from '@/entities/lead';
import { DateTime } from '@/shared/ui/data/DateTime';
import { Facts } from '@/shared/ui/data/Facts';
import { Band, BandHead } from '@/shared/ui/layout/Band';
import { Split } from '@/shared/ui/layout/Split';
import { describeEvent } from '../model/event';
import { findLead } from '../model/find-lead';
import styles from './lead-detail.module.css';

function consentLabel({ consents }: LeadDetail): string {
  const allows = (purpose: string) =>
    consents.find((consent) => consent.purpose === purpose)?.granted;
  return [
    allows('contact') ? 'Being contacted about this request' : 'No contact',
    allows('marketing') ? 'tips and updates' : 'no marketing',
  ].join(', ');
}

function runOutcome(run: ToolRun): string {
  if (run.status !== 'ready') return 'No result';
  return run.overall === null ? 'Shortlist' : `${run.overall} / ${MAX_TOTAL}`;
}

export async function LeadHistoryPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const lead = await findLead(params);
  const [{ runs }, staff, names] = await Promise.all([
    listRuns({ lead_id: lead.id }),
    listStaff(),
    staffNames(),
  ]);

  return (
    <Split
      aside={
        <>
          <Band>
            <LeadControls
              leadId={lead.id}
              status={lead.status}
              assignedTo={lead.assigned_to}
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
            {lead.lost_reason && (
              <p className={styles.reason}>{lead.lost_reason}</p>
            )}
          </Band>
          <Band>
            <BandHead label="Contact" />
            <Facts
              items={[
                {
                  label: 'Phone',
                  value: <a href={`tel:${lead.phone}`}>{lead.phone}</a>,
                },
                {
                  label: 'Email',
                  value: lead.email && (
                    <a href={`mailto:${lead.email}`}>{lead.email}</a>
                  ),
                },
                {
                  label: 'First contact',
                  value: lead.first_contacted_at && (
                    <DateTime value={lead.first_contacted_at} withTime />
                  ),
                },
                { label: 'Agreed to', value: consentLabel(lead) },
              ]}
            />
          </Band>
          <Band>
            <BandHead label="Study plans" />
            <Facts
              items={[
                { label: 'Country', value: lead.country },
                { label: 'Level', value: studyLevelLabel(lead.study_level) },
                { label: 'Intake', value: lead.intake },
                { label: 'Asked about', value: lead.topic },
                { label: 'Came from', value: LEAD_SOURCE_LABELS[lead.source] },
                {
                  label: 'Arrived',
                  value: <DateTime value={lead.created_at} withTime />,
                },
              ]}
            />
          </Band>
          {runs.length > 0 && (
            <Band>
              <BandHead label="AI results" />
              <ul className={styles.runs}>
                {runs.map((run) => (
                  <li key={run.id}>
                    <Link href={`${leadHref(lead.id)}/results#${run.id}`}>
                      <span>{run.title}</span>
                      <span className={styles.outcome}>{runOutcome(run)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Band>
          )}
        </>
      }
    >
      <Band>
        <LeadNoteForm leadId={lead.id} />
      </Band>
      <Band>
        <BandHead label="History" />
        <ul className={styles.events}>
          {lead.events.map((event) => {
            const { who, what } = describeEvent(event, lead.name, names);
            return (
              <li key={event.id} data-note={event.type === 'note' || undefined}>
                <div className={styles.eventHead}>
                  <span>
                    <strong>{who}</strong> {what}
                  </span>
                  <span className={styles.when}>
                    <DateTime value={event.created_at} recent />
                  </span>
                </div>
                {event.body && <p>{event.body}</p>}
              </li>
            );
          })}
        </ul>
      </Band>
    </Split>
  );
}
