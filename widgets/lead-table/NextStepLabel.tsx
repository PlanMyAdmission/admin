import { nextStep, type Lead } from '@/entities/lead';
import { whenLabel } from '@/shared/lib/calendar';
import table from '@/shared/ui/data/data-table.module.css';
import { NoValue } from '@/shared/ui/status/NoValue';

export function NextStepLabel({
  lead,
  now,
  timeZone,
}: {
  lead: Lead;
  now: number;
  timeZone: string;
}) {
  const step = nextStep(lead, now);

  switch (step.kind) {
    case 'closed':
      return <NoValue />;
    case 'none':
      return <span className={table.late}>Not set</span>;
    case 'call':
      return (
        <span className={step.late ? table.late : undefined}>First call</span>
      );
    case 'follow-up':
      return (
        <time
          dateTime={step.at}
          className={step.late ? table.late : undefined}
          title={step.late ? 'Overdue' : undefined}
        >
          {whenLabel(new Date(step.at), now, timeZone)}
        </time>
      );
  }
}
