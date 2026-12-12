import { Meter, MeterList } from '@/shared/ui/data/Meter';
import { Band, BandHead } from '@/shared/ui/layout/Band';

export function Breakdown<Key extends string>({
  title,
  keys,
  labels,
  counts,
}: {
  title: string;
  keys: readonly Key[];
  labels: Record<Key, string>;
  counts: Partial<Record<Key, number>>;
}) {
  const largest = Math.max(1, ...keys.map((key) => counts[key] ?? 0));

  return (
    <Band>
      <BandHead label={title} />
      <MeterList>
        {keys.map((key) => (
          <Meter
            key={key}
            label={labels[key]}
            share={(counts[key] ?? 0) / largest}
            value={counts[key] ?? 0}
          />
        ))}
      </MeterList>
    </Band>
  );
}
