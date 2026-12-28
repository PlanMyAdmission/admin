'use client';

import { useState, type FormEvent } from 'react';

import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LOST_REASON_LABELS,
  lostReasonLabel,
  type Lead,
} from '@/entities/lead';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { Facts } from '@/shared/ui/data/Facts';
import { Field } from '@/shared/ui/field/Field';
import { FilterSelect } from '@/shared/ui/field/FilterSelect';
import { Select } from '@/shared/ui/field/Select';
import formStyles from '@/shared/ui/form/AccountEdit.module.css';
import { FormError } from '@/shared/ui/form/FormError';
import { Modal } from '@/shared/ui/overlay/Modal';
import { useLeadChange } from '../model/use-lead-change';

export function LeadControls({
  lead,
  staff,
}: {
  lead: Lead;
  staff: { id: string; name: string }[];
}) {
  const { pending, error, update, touch } = useLeadChange(lead.id);
  const [losing, setLosing] = useState(false);

  function pickStatus(value: string) {
    const status = LEAD_STATUSES.find((known) => known === value);
    if (!status) return;
    if (status === 'lost') setLosing(true);
    else
      void update(
        { status },
        `Stage changed to ${LEAD_STATUS_LABELS[status]}.`,
      );
  }

  function pickCounsellor(id: string) {
    const name = staff.find((member) => member.id === id)?.name;
    void update(
      { assigned_to: id || null },
      name ? `Given to ${name}.` : 'No counsellor now.',
    );
  }

  function close() {
    if (pending) return;
    setLosing(false);
    touch();
  }

  async function markLost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get('reason'));
    if (
      await update({ status: 'lost', lost_reason: reason }, 'Marked as lost.')
    )
      setLosing(false);
  }

  return (
    <>
      <Facts
        items={[
          {
            label: 'Stage',
            value: (
              <FilterSelect
                boxed
                wide
                aria-label="Stage"
                value={lead.status}
                disabled={pending}
                onChange={(event) => pickStatus(event.target.value)}
              >
                {LEAD_STATUSES.map((key) => (
                  <option key={key} value={key}>
                    {LEAD_STATUS_LABELS[key]}
                  </option>
                ))}
              </FilterSelect>
            ),
          },
          ...(lead.status === 'lost'
            ? [{ label: 'Reason', value: lostReasonLabel(lead.lost_reason) }]
            : []),
          {
            label: 'Counsellor',
            value: (
              <FilterSelect
                boxed
                wide
                aria-label="Counsellor"
                value={lead.assigned_to ?? ''}
                disabled={pending}
                onChange={(event) => pickCounsellor(event.target.value)}
              >
                <option value="">No one yet</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </FilterSelect>
            ),
          },
        ]}
      />
      {error && !losing && <FormError message={error} />}
      <Modal
        open={losing}
        title="Mark as lost"
        description="Reports count these reasons. Add a note for anything else worth keeping."
        onClose={close}
      >
        <form className={formStyles.form} onSubmit={markLost}>
          <fieldset className={formStyles.fields}>
            <Field label="Why was this lead lost?" htmlFor="lost-reason">
              <Select id="lost-reason" name="reason" required defaultValue="">
                <option value="" disabled>
                  Pick a reason
                </option>
                {Object.entries(LOST_REASON_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </fieldset>
          {error && <FormError message={error} />}
          <div className={formStyles.actions}>
            <PanelButton onClick={close}>Cancel</PanelButton>
            <PanelButton variant="primary" type="submit" pending={pending}>
              {pending ? 'Saving…' : 'Mark as lost'}
            </PanelButton>
          </div>
        </form>
      </Modal>
    </>
  );
}
