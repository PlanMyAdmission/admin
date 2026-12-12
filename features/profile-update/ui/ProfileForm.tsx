'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { isApiError } from '@/shared/api/api-error';
import { apiFetch } from '@/shared/api/browser';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { FormError } from '@/shared/ui/form/FormError';
import { Input } from '@/shared/ui/field/Input';
import { Field } from '@/shared/ui/field/Field';
import { Modal } from '@/shared/ui/overlay/Modal';
import styles from '@/shared/ui/form/AccountEdit.module.css';
import { SettingRow } from '@/shared/ui/layout/SettingsSection';

const PHONE = /^\+[1-9]\d{6,14}$/;

export function ProfileForm({
  firstName: initialFirstName,
  lastName: initialLastName,
  phone: initialPhone,
}: {
  firstName: string;
  lastName: string;
  phone: string;
}) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [phone, setPhone] = useState(initialPhone);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [baseline, setBaseline] = useState({
    firstName: initialFirstName,
    lastName: initialLastName,
    phone: initialPhone,
  });
  const [pending, setPending] = useState(false);

  const dirty =
    firstName !== baseline.firstName ||
    lastName !== baseline.lastName ||
    phone !== baseline.phone;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (!firstName.trim() || !lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    if (baseline.phone && !phone.trim()) {
      setError('Enter a phone number to replace your current number.');
      return;
    }
    if (phone && !PHONE.test(phone.trim())) {
      setError(
        'Enter your phone in international format, starting with the country code.',
      );
      return;
    }

    setPending(true);
    try {
      await apiFetch('/api/main/user/update-profile', {
        method: 'PATCH',
        body: JSON.stringify({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
        }),
      });
      setBaseline({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
      });
      setFirstName(firstName.trim());
      setLastName(lastName.trim());
      setPhone(phone.trim());
      setEditing(false);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Could not save. Please try again.',
      );
    } finally {
      setPending(false);
    }
  }

  function cancel() {
    if (pending) return;
    setFirstName(baseline.firstName);
    setLastName(baseline.lastName);
    setPhone(baseline.phone);
    setError(null);
    setEditing(false);
  }

  return (
    <>
      <SettingRow
        label="Name"
        description={`${baseline.firstName} ${baseline.lastName}`}
      >
        <PanelButton
          size="small"
          onClick={() => {
            setEditing(true);
            setSaved(false);
          }}
        >
          Edit profile
        </PanelButton>
      </SettingRow>
      <SettingRow label="Phone" description={baseline.phone || 'Not added'} />
      {saved && (
        <p className={styles.notice} role="status">
          Profile updated.
        </p>
      )}
      <Modal open={editing} title="Edit profile" onClose={cancel}>
        <form className={styles.form} onSubmit={onSubmit}>
          <fieldset className={styles.fields} disabled={pending}>
            <div className={styles.pair}>
              <Field label="First name" htmlFor="first_name">
                <Input
                  id="first_name"
                  name="first_name"
                  autoComplete="given-name"
                  required
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </Field>
              <Field label="Last name" htmlFor="last_name">
                <Input
                  id="last_name"
                  name="last_name"
                  autoComplete="family-name"
                  required
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                />
              </Field>
            </div>
            <Field
              label="Phone"
              htmlFor="phone"
              hint="Include the country code, starting with +."
            >
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </Field>
          </fieldset>
          {error && <FormError message={error} />}
          <div className={styles.actions}>
            <PanelButton disabled={pending} onClick={cancel}>
              Cancel
            </PanelButton>
            <PanelButton
              variant="primary"
              type="submit"
              disabled={!dirty || pending}
              pending={pending}
            >
              {pending ? 'Saving…' : 'Save changes'}
            </PanelButton>
          </div>
        </form>
      </Modal>
    </>
  );
}
