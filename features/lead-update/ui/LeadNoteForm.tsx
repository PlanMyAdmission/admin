'use client';

import { useState, type FormEvent } from 'react';

import { isClosed, type Lead } from '@/entities/lead';
import { whenLabel } from '@/shared/lib/calendar';
import {
  RELATIVE_TICK_MS,
  useClock,
  useDisplayTimeZone,
} from '@/shared/lib/use-clock';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { FilterSelect } from '@/shared/ui/field/FilterSelect';
import { FormError } from '@/shared/ui/form/FormError';
import { FOLLOW_UP_CHOICES } from '../model/follow-up';
import { useLeadChange } from '../model/use-lead-change';
import styles from './lead-update.module.css';

const MAX_NOTE = 4000;

export function LeadNoteForm({ lead }: { lead: Lead }) {
  const [text, setText] = useState('');
  const [days, setDays] = useState('');
  const { pending, error, note } = useLeadChange(lead.id);
  const now = useClock(RELATIVE_TICK_MS) ?? Date.parse(lead.created_at);
  const timeZone = useDisplayTimeZone();
  const body = text.trim();
  const closed = isClosed(lead);
  const followUp = closed ? '' : days;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await note(body, followUp ? Number(followUp) : null)) {
      setText('');
      setDays('');
    }
  }

  return (
    <form onSubmit={save}>
      <div className={styles.note}>
        <textarea
          aria-label="Note"
          rows={3}
          maxLength={MAX_NOTE}
          placeholder="What happened, or what they need"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className={styles.noteFoot}>
          {!closed && (
            <label>
              Follow up
              <FilterSelect
                boxed
                value={days}
                onChange={(event) => setDays(event.target.value)}
              >
                <option value="">
                  {lead.follow_up_at
                    ? `Keep: ${whenLabel(new Date(lead.follow_up_at), now, timeZone)}`
                    : 'Not set'}
                </option>
                {FOLLOW_UP_CHOICES.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </FilterSelect>
            </label>
          )}
          <PanelButton
            size="small"
            type="submit"
            disabled={!body && !followUp}
            pending={pending}
          >
            {body || !followUp ? 'Save note' : 'Save follow-up'}
          </PanelButton>
        </div>
      </div>
      {error && <FormError message={error} />}
    </form>
  );
}
