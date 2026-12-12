'use client';

import { useState, type ChangeEvent, type ReactNode } from 'react';

import { passwordState } from '@/shared/lib/password';
import { Field as FieldShell } from '../field/Field';
import { Input } from '../field/Input';
import { SettingRow, SettingsControl } from '../layout/SettingsSection';
import styles from './Form.module.css';

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  aside,
  showMeter = false,
  row,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  aside?: ReactNode;
  showMeter?: boolean;
  row?: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  const state = passwordState(value);

  const strength = showMeter && state.strength && (
    <span
      className={styles.strengthWord}
      data-complete={state.complete || undefined}
    >
      {state.strength}
    </span>
  );

  const control = (
    <div className={styles.inputWrap}>
      <Input
        className={`${styles.input} ${styles.hasReveal}`}
        id={id}
        name={id}
        type={revealed ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onChange(event.target.value)
        }
      />
      <button
        className={styles.reveal}
        type="button"
        onClick={() => setRevealed((previous) => !previous)}
        aria-pressed={revealed}
        aria-label={revealed ? 'Hide password' : 'Show password'}
      >
        {revealed ? 'Hide' : 'Show'}
      </button>
    </div>
  );

  if (row)
    return (
      <SettingRow
        label={
          <span className={styles.rowLabel}>
            <label htmlFor={id}>{label}</label>
            {strength}
          </span>
        }
      >
        <SettingsControl>{control}</SettingsControl>
      </SettingRow>
    );

  const action = (aside || strength) && (
    <>
      {aside}
      {strength}
    </>
  );

  return (
    <FieldShell label={label} htmlFor={id} action={action}>
      {control}
    </FieldShell>
  );
}
