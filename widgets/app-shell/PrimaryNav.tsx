'use client';

import { usePathname } from 'next/navigation';

import styles from './AppShell.module.css';
import { isEntryPath, NAV_GROUPS } from './nav';
import { NavLink } from './NavLink';

export function PrimaryNav() {
  const pathname = usePathname();

  return NAV_GROUPS.map((group) => (
    <ul
      key={group.entries[0].key}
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
          />
        </li>
      ))}
    </ul>
  ));
}
