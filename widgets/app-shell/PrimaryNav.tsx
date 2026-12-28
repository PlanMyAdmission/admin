'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import styles from './AppShell.module.css';
import { LEADS_KEY, isEntryPath, navGroups } from './nav';
import { NavLink } from './NavLink';

export function PrimaryNav({
  admin,
  waiting,
}: {
  admin: boolean;
  waiting: ReactNode;
}) {
  const pathname = usePathname();

  return navGroups(admin).map((group) => (
    <ul
      key={group.label ?? ''}
      className={styles.group}
      aria-label={group.label ?? undefined}
    >
      {group.label && (
        <li className={styles.groupLabel} aria-hidden="true">
          {group.label}
        </li>
      )}
      {group.entries.map(({ key, label, href, Icon }) => (
        <li key={key}>
          <NavLink
            href={href}
            label={label}
            Icon={Icon}
            active={isEntryPath(pathname, href)}
          >
            {key === LEADS_KEY && waiting}
          </NavLink>
        </li>
      ))}
    </ul>
  ));
}
