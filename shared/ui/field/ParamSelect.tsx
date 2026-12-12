'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

import { FilterSelect } from './FilterSelect';

export type ParamOption = { value: string; label: string };

export function ParamSelect({
  name,
  label,
  any,
  options,
}: {
  name: string;
  label: string;
  any: string;
  options: readonly ParamOption[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  function pick(value: string) {
    const query = new URLSearchParams(params.toString());
    if (value) query.set(name, value);
    else query.delete(name);
    start(() => router.replace(`?${query.toString()}`, { scroll: false }));
  }

  return (
    <FilterSelect
      boxed
      aria-label={label}
      aria-busy={pending || undefined}
      value={params.get(name) ?? ''}
      onChange={(event) => pick(event.target.value)}
    >
      <option value="">{any}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </FilterSelect>
  );
}
