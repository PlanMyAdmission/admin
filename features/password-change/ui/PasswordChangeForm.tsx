'use client';

import { useState, type FormEvent } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { passwordError } from '@/shared/lib/password';
import { SettingRow } from '@/shared/ui/layout/SettingsSection';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { FormError } from '@/shared/ui/form/FormError';
import { PasswordField } from '@/shared/ui/form/PasswordField';
import { Modal } from '@/shared/ui/overlay/Modal';
import styles from '@/shared/ui/form/AccountEdit.module.css';

export function PasswordChangeForm() {
  const [editing, setEditing] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    const invalid = passwordError(next);
    if (invalid) {
      setError(invalid);
      return;
    }

    setPending(true);

    try {
      await apiFetch('/api/main/auth/password/change', {
        method: 'POST',
        body: JSON.stringify({
          current_password: current,
          new_password: next,
        }),
      });
      setCurrent('');
      setNext('');
      setSaved(true);
      setEditing(false);
    } catch (err) {
      setError(
        isApiError(err)
          ? err.message
          : 'Could not update your password. Please try again.',
      );
    } finally {
      setPending(false);
    }
  }

  function close() {
    if (pending) return;
    setEditing(false);
    setCurrent('');
    setNext('');
    setError(null);
  }

  return (
    <>
      <SettingRow label="Password" description="Manage your account password.">
        <PanelButton
          size="small"
          onClick={() => {
            setEditing(true);
            setSaved(false);
          }}
        >
          Change password
        </PanelButton>
      </SettingRow>
      {saved && (
        <p className={styles.notice} role="status">
          Password updated.
        </p>
      )}
      <Modal open={editing} title="Change password" onClose={close}>
        <form className={styles.form} onSubmit={onSubmit}>
          <fieldset className={styles.fields} disabled={pending}>
            <PasswordField
              id="current_password"
              label="Current password"
              autoComplete="current-password"
              placeholder="Enter your current password"
              value={current}
              onChange={setCurrent}
            />
            <PasswordField
              id="new_password"
              label="New password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={next}
              onChange={setNext}
              showMeter
            />
          </fieldset>
          {error && <FormError message={error} />}
          <div className={styles.actions}>
            <PanelButton disabled={pending} onClick={close}>
              Cancel
            </PanelButton>
            <PanelButton
              variant="primary"
              type="submit"
              disabled={!current || !next || pending}
              pending={pending}
            >
              {pending ? 'Updating…' : 'Update password'}
            </PanelButton>
          </div>
        </form>
      </Modal>
    </>
  );
}
