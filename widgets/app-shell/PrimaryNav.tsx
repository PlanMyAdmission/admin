'use client';

import { usePathname } from 'next/navigation';

import styles from './AppShell.module.css';
import { isEntryPath, NAV_ENTRIES } from './nav';
import { NavLink } from './NavLink';

export function PrimaryNav({ admin }: { admin: boolean }) {
  const pathname = usePathname();

  return (
    <ul className={styles.group}>
      {NAV_ENTRIES.filter((entry) => admin || !entry.adminOnly).map(
        ({ key, label, href, Icon }) => (
          <li key={key}>
            <NavLink
              href={href}
              label={label}
              Icon={Icon}
              active={isEntryPath(pathname, href)}
            />
          </li>
        ),
      )}
    </ul>
  );
}
