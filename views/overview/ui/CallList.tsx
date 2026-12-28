'use client';

import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { leadHref, nextStep, studyPlan, type Lead } from '@/entities/lead';
import { CallOutcome } from '@/features/lead-update';
import { whenLabel } from '@/shared/lib/calendar';
import { durationLabel } from '@/shared/lib/duration';
import {
  RELATIVE_TICK_MS,
  useClock,
  useDisplayTimeZone,
} from '@/shared/lib/use-clock';
import { ContactLink } from '@/shared/ui/action/ContactLink';
import styles from './overview.module.css';

const MINUTE_MS = 60_000;

export function CallList({ leads }: { leads: Lead[] }) {
  const [calling, setCalling] = useState<string | null>(null);
  const now = useClock(RELATIVE_TICK_MS) ?? 0;
  const timeZone = useDisplayTimeZone();

  return (
    <ul className={styles.calls}>
      {leads.map((lead) => {
        const step = nextStep(lead, now);
        const late = 'late' in step && step.late;
        return (
          <li key={lead.id}>
            <div className={styles.person}>
              <Link href={leadHref(lead.id)}>{lead.name}</Link>
              <span>{studyPlan(lead) || lead.phone}</span>
            </div>
            <span className={styles.wait} data-late={late || undefined}>
              {step.kind === 'follow-up'
                ? whenLabel(new Date(step.at), now, timeZone)
                : durationLabel(
                    (now - Date.parse(lead.created_at)) / MINUTE_MS,
                  )}
            </span>
            {calling === lead.id ? (
              <div className={styles.outcome}>
                <CallOutcome
                  leadId={lead.id}
                  leadName={lead.name}
                  onDone={() => setCalling(null)}
                />
              </div>
            ) : (
              <ContactLink
                href={`tel:${lead.phone}`}
                onClick={() => setCalling(lead.id)}
              >
                <Phone aria-hidden="true" />
                Call
                <span className={styles.srOnly}> {lead.name}</span>
              </ContactLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
