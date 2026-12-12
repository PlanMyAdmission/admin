'use client';

import { useFormatter } from 'next-intl';

export function FormattedNumber({ value }: { value: number }) {
  const formatter = useFormatter();

  return formatter.number(value, 'credits');
}
