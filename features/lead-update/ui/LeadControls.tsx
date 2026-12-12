'use client';

import { useState, type FormEvent } from 'react';

import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  leadPath,
  type LeadStatus,
} from '@/entities/lead';
import { apiFetch } from '@/shared/api/browser';
import { useWrite } from '@/shared/lib/use-write';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { Field } from '@/shared/ui/field/Field';
import { Select } from '@/shared/ui/field/Select';
import { Textarea } from '@/shared/ui/field/Textarea';
import formStyles from '@/shared/ui/form/AccountEdit.module.css';
import { FormError } from '@/shared/ui/form/FormError';
import { Modal } from '@/shared/ui/overlay/Modal';
import styles from './LeadControls.module.css';

type Change = {
  status?: LeadStatus;
  lost_reason?: string;
  assigned_to?: string | null;
};

const MAX_REASON = 300;

export function LeadControls({
  leadId,
  status,
  assignedTo,
  staff,
}: {
  leadId: string;
  status: LeadStatus;
  assignedTo: string | null;
  staff: { id: string; name: string }[];
}) {
  const { pending, error, run, touch } = useWrite();
  const [losing, setLosing] = useState(false);
  const [reason, setReason] = useState('');

  const save = (change: Change) =>
    run(
      () =>
        apiFetch(`/api/main${leadPath(leadId)}`, {
          method: 'PATCH',
          body: JSON.stringify(change),
        }),
      'Could not save that change. Please retry.',
    );

  function pickStatus(value: string) {
    const next = LEAD_STATUSES.find((known) => known === value);
    if (!next) return;
    if (next === 'lost') setLosing(true);
    else void save({ status: next });
  }

  function close() {
    if (pending) return;
    setLosing(false);
    setReason('');
    touch();
  }

  async function markLost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await save({ status: 'lost', lost_reason: reason.trim() });
    if (!result.ok) return;
    setLosing(false);
    setReason('');
  }

  return (
    <div className={styles.controls}>
      <Field label="Status" htmlFor="lead-status">
        <Select
          id="lead-status"
          value={status}
          disabled={pending}
          onChange={(event) => pickStatus(event.target.value)}
        >
          {LEAD_STATUSES.map((key) => (
            <option key={key} value={key}>
              {LEAD_STATUS_LABELS[key]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Counsellor" htmlFor="lead-counsellor">
        <Select
          id="lead-counsellor"
          value={assignedTo ?? ''}
          disabled={pending}
          onChange={(event) =>
            void save({ assigned_to: event.target.value || null })
          }
        >
          <option value="">No one yet</option>
          {staff.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </Select>
      </Field>
      {error && !losing && (
        <div className={styles.error}>
          <FormError message={error} />
        </div>
      )}
      <Modal
        open={losing}
        title="Mark as lost"
        description="The reason is kept in the history."
        onClose={close}
      >
        <form className={formStyles.form} onSubmit={markLost}>
          <fieldset className={formStyles.fields}>
            <Field label="Why was this lead lost?" htmlFor="lost-reason">
              <Textarea
                id="lost-reason"
                rows={3}
                required
                maxLength={MAX_REASON}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </Field>
          </fieldset>
          {error && <FormError message={error} />}
          <div className={formStyles.actions}>
            <PanelButton onClick={close}>Cancel</PanelButton>
            <PanelButton
              variant="primary"
              type="submit"
              disabled={!reason.trim() || pending}
              pending={pending}
            >
              {pending ? 'Saving…' : 'Mark as lost'}
            </PanelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
