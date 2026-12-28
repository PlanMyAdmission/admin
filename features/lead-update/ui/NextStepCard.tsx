'use client';

import { Calendar, Phone } from 'lucide-react';

import { nextStep, type Lead } from '@/entities/lead';
import { whenLabel } from '@/shared/lib/calendar';
import { durationLabel } from '@/shared/lib/duration';
import {
  RELATIVE_TICK_MS,
  useClock,
  useDisplayTimeZone,
} from '@/shared/lib/use-clock';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { FormError } from '@/shared/ui/form/FormError';
import { useCalling } from '../model/calling';
import { useLeadChange } from '../model/use-lead-change';
import { CallOutcome } from './CallOutcome';
import styles from './lead-update.module.css';

const MINUTE_MS = 60_000;

export function NextStepCard({
  lead,
  counsellor,
}: {
  lead: Lead;
  counsellor: string | null;
}) {
  const now = useClock(RELATIVE_TICK_MS) ?? Date.parse(lead.created_at);
  const timeZone = useDisplayTimeZone();
  const { calling, setCalling } = useCalling();
  const { pending, error, update } = useLeadChange(lead.id);
  const step = nextStep(lead, now);

  if (step.kind === 'closed') return null;

  const { title, detail } = {
    call: () => ({
      title: 'First call',
      detail: `Waiting ${durationLabel((now - Date.parse(lead.created_at)) / MINUTE_MS)}`,
    }),
    'follow-up': () => ({
      title: `Follow-up: ${whenLabel(new Date(lead.follow_up_at ?? now), now, timeZone)}`,
      detail: counsellor ? `With ${counsellor}` : 'With no one yet',
    }),
    none: () => ({
      title: 'No next step',
      detail: 'Pick a follow-up date above so this lead is not forgotten.',
    }),
  }[step.kind]();
  const late = step.kind === 'follow-up' && step.late;
  const Icon = step.kind === 'follow-up' ? Calendar : Phone;

  return (
    <section className={styles.next} aria-label="Next step">
      <Icon size={16} aria-hidden="true" />
      <div className={styles.nextText}>
        <strong>{title}</strong>
        <span data-late={late || undefined}>
          {late ? `Overdue. ${detail}` : detail}
        </span>
      </div>
      {calling ? (
        <CallOutcome
          leadId={lead.id}
          leadName={lead.name}
          onDone={() => setCalling(false)}
        />
      ) : (
        step.kind === 'follow-up' && (
          <PanelButton
            size="small"
            pending={pending}
            onClick={() =>
              void update(
                { follow_up_at: null },
                'Follow-up done. Set the next one when you know it.',
              )
            }
          >
            Mark done
          </PanelButton>
        )
      )}
      {error && (
        <div className={styles.error}>
          <FormError message={error} />
        </div>
      )}
    </section>
  );
}
