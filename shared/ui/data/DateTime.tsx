'use client';

import {
  calendarDay,
  clockLabel,
  dateLabel,
  dayOf,
  parseTimestamp,
  zonedTime,
  type ZonedTime,
} from '@/shared/lib/calendar';
import {
  RELATIVE_TICK_MS,
  useClock,
  useDisplayTimeZone,
} from '@/shared/lib/use-clock';

const RELATIVE_UNITS = [
  { name: 'year', seconds: 31_536_000 },
  { name: 'month', seconds: 2_628_000 },
  { name: 'week', seconds: 604_800 },
  { name: 'day', seconds: 86_400 },
  { name: 'hour', seconds: 3_600 },
  { name: 'minute', seconds: 60 },
] as const;

function exactLabel(time: ZonedTime) {
  return `${dateLabel(time)} at ${clockLabel(time)} ${time.zone}`;
}

function relativeLabel(date: Date, now: number) {
  const elapsed = (now - date.getTime()) / 1000;
  const magnitude = Math.abs(elapsed);
  const unit = RELATIVE_UNITS.find(({ seconds }) => magnitude >= seconds);

  if (!unit) return 'now';

  const amount = Math.round(magnitude / unit.seconds);
  const span = `${amount} ${unit.name}${amount === 1 ? '' : 's'}`;

  return elapsed >= 0 ? `${span} ago` : `in ${span}`;
}

const DAY_MS = 86_400_000;

function withoutYear(time: ZonedTime): string {
  const label = dateLabel(time);
  return label.slice(0, label.lastIndexOf(' '));
}

function recentLabel(date: Date, now: number, timeZone: string): string {
  const local = zonedTime(date, timeZone);
  const day = dayOf(local);
  if (date.getTime() <= now && day === calendarDay(new Date(now), timeZone)) {
    return relativeLabel(date, now);
  }
  if (day === calendarDay(new Date(now - DAY_MS), timeZone)) {
    return `Yesterday, ${clockLabel(local)}`;
  }
  if (local.year === zonedTime(new Date(now), timeZone).year) {
    return `${withoutYear(local)}, ${clockLabel(local)}`;
  }
  return dateLabel(local);
}

export function DateTime({
  value,
  relative = false,
  recent = false,
  withTime = false,
  clock = false,
}: {
  value: string;
  relative?: boolean;
  recent?: boolean;
  withTime?: boolean;
  clock?: boolean;
}) {
  const now = useClock(RELATIVE_TICK_MS, relative || recent);
  const viewerZone = useDisplayTimeZone();
  const date = parseTimestamp(value);

  if (Number.isNaN(date.getTime())) return null;

  if (clock) {
    const local = zonedTime(date, viewerZone);
    const exact = exactLabel(local);
    return (
      <time dateTime={value} title={exact} aria-label={exact}>
        {clockLabel(local)}
      </time>
    );
  }

  if (recent) {
    const local = zonedTime(date, viewerZone);
    const exact = exactLabel(local);
    return (
      <time dateTime={value} title={exact} aria-label={exact}>
        {now === null
          ? `${dateLabel(local)}, ${clockLabel(local)}`
          : recentLabel(date, now, viewerZone)}
      </time>
    );
  }

  const local = zonedTime(date, viewerZone);
  const exact = exactLabel(local);

  if (withTime)
    return (
      <time
        dateTime={value}
        title={now === null ? exact : relativeLabel(date, now)}
        aria-label={exact}
      >
        {dateLabel(local)}
        <span aria-hidden="true"> · </span>
        {clockLabel(local)}
      </time>
    );

  const label =
    relative && now !== null ? relativeLabel(date, now) : dateLabel(local);

  return (
    <time dateTime={value} title={exact} aria-label={exact}>
      {label}
    </time>
  );
}
