'use client';

import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

import styles from './AppShell.module.css';
import { useSidebar } from './sidebar-context';

export function NavLink({
  href,
  label,
  Icon,
  active,
}: {
  href: string;
  label: string;
  Icon: LucideIcon;
  active?: boolean;
}) {
  const { collapsed, setOpenMobile } = useSidebar();

  return (
    <Link
      className={styles.item}
      href={href}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      onClick={() => setOpenMobile(false)}
    >
      <Icon className={styles.icon} size={18} />
      <span className={styles.label}>{label}</span>
    </Link>
  );
}
