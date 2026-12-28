import {
  ChartColumn,
  FileText,
  LayoutGrid,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

import { LEADS_HREF } from '@/entities/lead';
import { RESULTS_HREF } from '@/entities/tool-run';
import { HOME_PATH } from '@/shared/config/site';

export type NavEntry = {
  key: string;
  label: string;
  href: string;
  Icon: LucideIcon;
  adminOnly?: boolean;
};

export const LEADS_KEY = 'leads';

const DAILY: readonly NavEntry[] = [
  { key: 'overview', label: 'Overview', href: HOME_PATH, Icon: LayoutGrid },
  { key: LEADS_KEY, label: 'Leads', href: LEADS_HREF, Icon: Users },
  {
    key: 'reports',
    label: 'Reports',
    href: '/reports',
    Icon: ChartColumn,
    adminOnly: true,
  },
  { key: 'results', label: 'AI results', href: RESULTS_HREF, Icon: FileText },
];

const MANAGE: readonly NavEntry[] = [
  {
    key: 'team',
    label: 'Team',
    href: '/team',
    Icon: UsersRound,
    adminOnly: true,
  },
];

export function navGroups(admin: boolean) {
  return [
    { label: null, entries: DAILY },
    { label: 'Manage', entries: MANAGE },
  ]
    .map(({ label, entries }) => ({
      label,
      entries: entries.filter((entry) => admin || !entry.adminOnly),
    }))
    .filter(({ entries }) => entries.length > 0);
}

export function isEntryPath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
