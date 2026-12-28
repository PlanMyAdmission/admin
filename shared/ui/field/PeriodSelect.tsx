import { DEFAULT_PERIOD, PERIODS, PERIOD_PARAM } from '@/shared/lib/period';
import { ParamSelect } from './ParamSelect';

export function PeriodSelect() {
  return (
    <ParamSelect
      name={PERIOD_PARAM}
      label="Period"
      initial={String(DEFAULT_PERIOD)}
      options={PERIODS.map((days) => ({
        value: String(days),
        label: `Last ${days} days`,
      }))}
    />
  );
}
