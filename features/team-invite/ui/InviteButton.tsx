'use client';

import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { STAFF_ROLES, STAFF_ROLE_LABELS, TEAM_PATH } from '@/entities/user';
import { apiFetch } from '@/shared/api/browser';
import { useWrite } from '@/shared/lib/use-write';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { Field } from '@/shared/ui/field/Field';
import { Input } from '@/shared/ui/field/Input';
import { Select } from '@/shared/ui/field/Select';
import formStyles from '@/shared/ui/form/AccountEdit.module.css';
import { FormError } from '@/shared/ui/form/FormError';
import { Modal } from '@/shared/ui/overlay/Modal';

export function InviteButton() {
  const [open, setOpen] = useState(false);
  const { pending, error, run, touch } = useWrite();

  function close() {
    if (pending) return;
    setOpen(false);
    touch();
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const result = await run(
      () =>
        apiFetch(`/api/main${TEAM_PATH}`, {
          method: 'POST',
          body: JSON.stringify({
            first_name: text('first_name'),
            last_name: text('last_name') || undefined,
            email: text('email'),
            role: text('role'),
          }),
        }),
      'Could not send the invite. Please retry.',
    );
    if (result.ok) setOpen(false);
  }

  return (
    <>
      <PanelButton variant="primary" size="small" onClick={() => setOpen(true)}>
        <Plus aria-hidden="true" />
        Invite
      </PanelButton>
      <Modal
        open={open}
        title="Invite someone"
        description="They get an email with a link that works for 7 days."
        onClose={close}
      >
        {open && (
          <form className={formStyles.form} onSubmit={invite}>
            <fieldset className={formStyles.fields} disabled={pending}>
              <div className={formStyles.pair}>
                <Field label="First name" htmlFor="invite-first">
                  <Input
                    id="invite-first"
                    name="first_name"
                    maxLength={64}
                    required
                  />
                </Field>
                <Field label="Last name" htmlFor="invite-last">
                  <Input id="invite-last" name="last_name" maxLength={64} />
                </Field>
              </div>
              <Field label="Email" htmlFor="invite-email">
                <Input id="invite-email" name="email" type="email" required />
              </Field>
              <Field
                label="Role"
                htmlFor="invite-role"
                hint="Counsellors see leads and AI results. Admins can also manage the team."
              >
                <Select id="invite-role" name="role">
                  {STAFF_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {STAFF_ROLE_LABELS[role]}
                    </option>
                  ))}
                </Select>
              </Field>
            </fieldset>
            {error && <FormError message={error} />}
            <div className={formStyles.actions}>
              <PanelButton onClick={close}>Cancel</PanelButton>
              <PanelButton variant="primary" type="submit" pending={pending}>
                {pending ? 'Sending…' : 'Send invite'}
              </PanelButton>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
