import {
  FileText,
  House,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

import { HOME_PATH } from '@/shared/config/site';

export type NavEntry = {
  key: string;
  label: string;
  href: string;
  Icon: LucideIcon;
  adminOnly?: boolean;
};

export const NAV_ENTRIES: readonly NavEntry[] = [
  { key: 'overview', label: 'Overview', href: HOME_PATH, Icon: House },
  { key: 'leads', label: 'Leads', href: '/leads', Icon: Users },
  { key: 'results', label: 'AI results', href: '/results', Icon: FileText },
  {
    key: 'team',
    label: 'Team',
    href: '/team',
    Icon: UsersRound,
    adminOnly: true,
  },
];

export function isEntryPath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
