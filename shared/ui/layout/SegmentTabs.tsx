'use client';

import { useSearchParams, useSelectedLayoutSegment } from 'next/navigation';

import { Tabs, type Tab, type TabsPlacement } from './Tabs';

export type SegmentTab = Omit<Tab, 'key' | 'href'> & {
  segment: string | null;
};

export function SegmentTabs({
  label,
  base,
  tabs,
  keep = [],
  placement,
}: {
  label: string;
  base: string;
  tabs: SegmentTab[];
  keep?: readonly string[];
  placement?: TabsPlacement;
}) {
  const selected = useSelectedLayoutSegment();
  const segment = selected?.startsWith('(') ? null : selected;
  const params = useSearchParams();
  const carried = new URLSearchParams(
    keep.flatMap((name) => params.getAll(name).map((value) => [name, value])),
  ).toString();
  const current = tabs.find((tab) => tab.segment === segment) ?? tabs[0];

  return (
    <Tabs
      label={label}
      placement={placement}
      current={current?.segment ?? ''}
      tabs={tabs.map(({ segment: path, ...tab }) => ({
        ...tab,
        key: path ?? '',
        href: `${path ? `${base}/${path}` : base}${carried ? `?${carried}` : ''}`,
      }))}
    />
  );
}
