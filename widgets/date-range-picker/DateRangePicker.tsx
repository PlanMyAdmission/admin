'use client';

import { DayPicker, TZDate, type DateRange as Picked } from '@daypicker/react';
import { CalendarDays, Check } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  useId,
  useRef,
  useState,
  useTransition,
  type ToggleEvent,
} from 'react';

import { anchorBelow } from '@/shared/lib/anchor';
import { useDisplayTimeZone } from '@/shared/lib/use-clock';
import {
  DATE_RANGE_PRESETS,
  DATE_RANGE_PRESET_LABELS,
  DATE_RANGE_PRESET_SHORT_LABELS,
  MAX_RANGE_DAYS,
  dateOfKey,
  keyOfDate,
  matchingPreset,
  presetRange,
  rangeDays,
  rangeLabel,
  shortRangeLabel,
  spanLabel,
  todayKey,
  type DateRange,
} from '@/shared/lib/date-range';
import { Button } from '@/shared/ui/action/Button';
import { Spinner } from '@/shared/ui/status/Spinner';
import calendar from './calendar.module.css';
import styles from './DateRangePicker.module.css';

const UTC = 'UTC';
const NARROW = '(max-width: 40rem)';

const CALENDAR_CLASSES = {
  root: calendar.root,
  months: calendar.months,
  month: calendar.month,
  month_caption: calendar.monthCaption,
  caption_label: calendar.captionLabel,
  nav: calendar.nav,
  button_previous: calendar.navButton,
  button_next: calendar.navButton,
  chevron: calendar.chevron,
  month_grid: calendar.grid,
  weekday: calendar.weekday,
  day: calendar.day,
  day_button: calendar.dayButton,
  today: calendar.today,
  disabled: calendar.disabled,
  outside: calendar.outside,
  hidden: calendar.hidden,
  range_start: calendar.rangeStart,
  range_middle: calendar.rangeMiddle,
  range_end: calendar.rangeEnd,
};

function utcDate(key: string): TZDate {
  return new TZDate(dateOfKey(key).getTime(), UTC);
}

function monthsBefore(key: string, months: number): TZDate {
  const [year, month] = key.split('-').map(Number);
  return new TZDate(Date.UTC(year, month - months, 1), UTC);
}

function pickedRange(picked: Picked | undefined): DateRange | null {
  if (!picked?.from || !picked.to) return null;
  return { from: keyOfDate(picked.from), to: keyOfDate(picked.to) };
}

function daysLabel(range: DateRange): string {
  const days = rangeDays(range);
  return `${spanLabel(range)} · ${days} ${days === 1 ? 'day' : 'days'}`;
}

export function DateRangePicker({ value }: { value: DateRange }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<Picked | null>(null);
  const [months, setMonths] = useState(2);
  const [opened, setOpened] = useState(0);
  const today = todayKey(useDisplayTimeZone());
  const selected = draft ?? {
    from: utcDate(value.from),
    to: utcDate(value.to),
  };
  const chosen = pickedRange(selected);
  const current = matchingPreset(value, today);

  function prepare(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState !== 'open') return;
    anchorBelow(event.currentTarget, triggerRef.current);
    setDraft(null);
    setMonths(window.matchMedia(NARROW).matches ? 1 : 2);
    setOpened((count) => count + 1);
  }

  function apply(range: DateRange) {
    panelRef.current?.hidePopover();
    if (range.from === value.from && range.to === value.to) return;
    const next = new URLSearchParams(params.toString());
    next.delete('range');
    next.set('from', range.from);
    next.set('to', range.to);
    startTransition(() =>
      router.replace(`${pathname}?${next.toString()}`, { scroll: false }),
    );
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        popoverTarget={panelId}
        aria-haspopup="dialog"
        aria-busy={pending || undefined}
        disabled={pending}
      >
        {pending ? <Spinner /> : <CalendarDays aria-hidden="true" />}
        <span className={styles.long}>{rangeLabel(value, today)}</span>
        <span className={styles.short}>{shortRangeLabel(value, today)}</span>
      </button>
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        role="dialog"
        aria-label="Date range"
        className={styles.panel}
        onBeforeToggle={prepare}
      >
        <div className={styles.presets} role="group" aria-label="Quick ranges">
          {DATE_RANGE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={styles.preset}
              aria-pressed={preset === current}
              onClick={() => apply(presetRange(preset, today))}
            >
              <span className={styles.long}>
                {DATE_RANGE_PRESET_LABELS[preset]}
              </span>
              <span className={styles.short}>
                {DATE_RANGE_PRESET_SHORT_LABELS[preset]}
              </span>
              {preset === current && (
                <Check aria-hidden="true" className={styles.check} />
              )}
            </button>
          ))}
        </div>
        <div className={styles.custom}>
          <DayPicker
            key={opened}
            mode="range"
            timeZone={UTC}
            numberOfMonths={months}
            weekStartsOn={1}
            defaultMonth={
              months === 1 ? utcDate(value.from) : monthsBefore(value.to, 2)
            }
            today={utcDate(today)}
            endMonth={utcDate(today)}
            disabled={{ after: utcDate(today) }}
            max={MAX_RANGE_DAYS - 1}
            selected={selected}
            onSelect={(next) => setDraft(next ?? { from: undefined })}
            classNames={CALENDAR_CLASSES}
          />
          <div className={styles.footer}>
            <span className={styles.summary}>
              {chosen ? daysLabel(chosen) : 'Pick the last day'}
            </span>
            <Button
              size="small"
              onClick={() => panelRef.current?.hidePopover()}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant="primary"
              disabled={!chosen}
              onClick={() => chosen && apply(chosen)}
            >
              Apply
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
