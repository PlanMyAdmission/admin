'use client';

import {
  Calendar,
  CircleCheck,
  FileText,
  Globe,
  Phone,
  StickyNote,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

import type { LeadEvent } from '@/entities/lead';
import type { ToolRun } from '@/entities/tool-run';
import {
  clockLabel,
  dayLabel,
  whenInText,
  zonedTime,
} from '@/shared/lib/calendar';
import {
  RELATIVE_TICK_MS,
  useClock,
  useDisplayTimeZone,
} from '@/shared/lib/use-clock';
import {
  describeEvent,
  describeRun,
  type HistoryEntry,
} from '../model/history';
import styles from './lead-detail.module.css';

const ICONS: Record<HistoryEntry['type'], LucideIcon> = {
  captured: Globe,
  note: StickyNote,
  status: CircleCheck,
  assigned: UserRound,
  call: Phone,
  follow_up: Calendar,
  result: FileText,
};

export function History({
  leadName,
  events,
  runs,
  staff,
}: {
  leadName: string;
  events: LeadEvent[];
  runs: ToolRun[];
  staff: Record<string, string>;
}) {
  const now = useClock(RELATIVE_TICK_MS) ?? 0;
  const timeZone = useDisplayTimeZone();
  const today = zonedTime(new Date(now), timeZone);
  const when = (at: string) => whenInText(new Date(at), now, timeZone);
  const dayOf = (entry: HistoryEntry | undefined) =>
    entry && dayLabel(zonedTime(new Date(entry.at), timeZone), today);

  const entries = [
    ...events.map((event) => describeEvent(event, leadName, staff, when)),
    ...runs.map(describeRun),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  return (
    <ul className={styles.history} aria-label="History">
      {entries.map((entry, index) => {
        const Icon = ICONS[entry.type];
        const day = dayOf(entry);
        return (
          <li key={entry.id}>
            {day !== dayOf(entries[index - 1]) && (
              <h2 className={styles.day}>{day}</h2>
            )}
            <div className={styles.event}>
              <Icon size={16} aria-hidden="true" />
              <span>
                <strong>{entry.who}</strong> {entry.what}
              </span>
              <time dateTime={entry.at}>
                {clockLabel(zonedTime(new Date(entry.at), timeZone))}
              </time>
              {entry.body && <p>{entry.body}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
