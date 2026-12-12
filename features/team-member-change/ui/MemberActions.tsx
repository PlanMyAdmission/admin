'use client';

import { useState } from 'react';

import {
  STAFF_ROLE_LABELS,
  TEAM_PATH,
  staffName,
  type TeamMember,
} from '@/entities/user';
import { apiFetch } from '@/shared/api/browser';
import { useWrite } from '@/shared/lib/use-write';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import formStyles from '@/shared/ui/form/AccountEdit.module.css';
import { FormError } from '@/shared/ui/form/FormError';
import { Modal } from '@/shared/ui/overlay/Modal';

export function MemberActions({ member }: { member: TeamMember }) {
  const [open, setOpen] = useState(false);
  const { pending, saved, error, run, touch } = useWrite();
  const path = `/api/main${TEAM_PATH}/${member.id}`;
  const otherRole = member.role === 'admin' ? 'counsellor' : 'admin';

  function close() {
    if (pending) return;
    setOpen(false);
    touch();
  }

  const change = (body: { role?: string; disabled?: boolean }) =>
    run(
      () => apiFetch(path, { method: 'PATCH', body: JSON.stringify(body) }),
      'Could not save that change. Please retry.',
    );

  const invite = () =>
    run(
      () => apiFetch(`${path}/invite`, { method: 'POST' }),
      'Could not send the invite. Please retry.',
    );

  return (
    <>
      <PanelButton size="small" onClick={() => setOpen(true)}>
        Manage
      </PanelButton>
      <Modal
        open={open}
        title={staffName(member)}
        description={`${STAFF_ROLE_LABELS[member.role]}, ${member.email}`}
        onClose={close}
      >
        {error && <FormError message={error} />}
        {saved && !error && (
          <p className={formStyles.notice} role="status">
            Saved.
          </p>
        )}
        <div className={formStyles.actions}>
          {!member.verified && !member.disabled && (
            <PanelButton disabled={pending} onClick={() => void invite()}>
              Send invite again
            </PanelButton>
          )}
          <PanelButton
            disabled={pending}
            onClick={() => void change({ role: otherRole })}
          >
            Make {STAFF_ROLE_LABELS[otherRole].toLowerCase()}
          </PanelButton>
          <PanelButton
            variant={member.disabled ? 'primary' : 'danger'}
            disabled={pending}
            onClick={() => void change({ disabled: !member.disabled })}
          >
            {member.disabled ? 'Enable account' : 'Disable account'}
          </PanelButton>
        </div>
      </Modal>
    </>
  );
}
