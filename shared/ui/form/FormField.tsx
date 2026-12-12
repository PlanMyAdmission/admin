'use client';

import type { ChangeEvent } from 'react';

import { Field as FieldShell } from '../field/Field';
import { Input } from '../field/Input';
import styles from './Form.module.css';

export function FormField({
  id,
  label,
  type,
  value,
  onChange,
  autoComplete,
  placeholder,
  hint,
  maxLength,
  readOnly,
  required = true,
}: {
  id: string;
  label: string;
  type: 'email' | 'text';
  value: string;
  onChange?: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  maxLength?: number;
  readOnly?: boolean;
  required?: boolean;
}) {
  return (
    <FieldShell label={label} htmlFor={id} hint={hint}>
      <Input
        className={styles.input}
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        readOnly={readOnly}
        value={value}
        onChange={
          onChange &&
          ((event: ChangeEvent<HTMLInputElement>) =>
            onChange(event.target.value))
        }
      />
    </FieldShell>
  );
}
