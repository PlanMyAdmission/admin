import { UserRound, type LucideIcon } from 'lucide-react';

import { ACCOUNT_HREF } from '@/entities/user';

export type NavEntry = {
  key: string;
  label: string;
  href: string;
  Icon: LucideIcon;
};

export type NavGroup = {
  label: string | null;
  entries: NavEntry[];
};

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: null,
    entries: [
      { key: 'account', label: 'Account', href: ACCOUNT_HREF, Icon: UserRound },
    ],
  },
];

export function isEntryPath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function sectionLabel(pathname: string): string | undefined {
  return NAV_GROUPS.flatMap((group) => group.entries).find((entry) =>
    isEntryPath(pathname, entry.href),
  )?.label;
}
