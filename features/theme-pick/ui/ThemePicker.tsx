'use client';

import { Check } from 'lucide-react';
import { useId, useSyncExternalStore } from 'react';

import {
  chooseTheme,
  storedThemeChoice,
  subscribeThemeChoice,
  type Theme,
  type ThemeChoice,
} from '@/shared/lib/theme';
import styles from './theme-pick.module.css';

const OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'warm', label: 'Warm' },
];

function serverChoice(): ThemeChoice {
  return 'system';
}

type SampleHalf = 'start' | 'end';

function Sample({ theme, half }: { theme: Theme; half?: SampleHalf }) {
  return (
    <span className={styles.sample} data-half={half} data-theme={theme}>
      {half !== 'end' && (
        <span className={styles.sampleSide}>
          <span className={styles.sampleLine} data-strong />
          <span className={styles.sampleLine} />
          <span className={styles.sampleLine} data-short />
        </span>
      )}
      <span className={styles.samplePlane}>
        <span className={styles.sampleLine} data-strong data-short />
        <span className={styles.sampleCard}>
          <span className={styles.sampleLine} />
          <span className={styles.sampleAccent} />
        </span>
      </span>
    </span>
  );
}

function Preview({ choice }: { choice: ThemeChoice }) {
  if (choice !== 'system') return <Sample theme={choice} />;
  return (
    <span className={styles.split}>
      <Sample half="start" theme="light" />
      <Sample half="end" theme="dark" />
    </span>
  );
}

export function ThemePicker() {
  const id = useId();
  const choice = useSyncExternalStore(
    subscribeThemeChoice,
    storedThemeChoice,
    serverChoice,
  );

  return (
    <div className={styles.choices} role="radiogroup" aria-label="Theme">
      {OPTIONS.map((option) => (
        <label className={styles.choice} key={option.value}>
          <input
            checked={choice === option.value}
            className={styles.input}
            name={id}
            onChange={() => chooseTheme(option.value)}
            type="radio"
            value={option.value}
          />
          <span className={styles.art}>
            <Preview choice={option.value} />
          </span>
          <span className={styles.foot}>
            <span>{option.label}</span>
            <span className={styles.check} aria-hidden="true">
              {choice === option.value && <Check />}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
