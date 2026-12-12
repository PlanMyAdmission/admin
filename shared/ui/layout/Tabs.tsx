import Link from 'next/link';
import type { ReactNode } from 'react';

import { Count } from '../status/Count';
import { SkeletonText } from '../status/SkeletonText';
import styles from './Tabs.module.css';

type TabsPlacement = 'page' | 'pane';

export type Tab = {
  key: string;
  label: string;
  href: string;
  count?: number;
  highlight?: boolean;
  icon?: ReactNode;
};

export function Tabs({
  label,
  tabs,
  current,
  placement = 'page',
}: {
  label: string;
  tabs: Tab[];
  current: string | null;
  placement?: TabsPlacement;
}) {
  if (tabs.length < 2) return null;

  return (
    <nav className={`${styles.tabs} ${styles[placement]}`} aria-label={label}>
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.key === current ? 'page' : undefined}
          aria-label={tab.icon ? tab.label : undefined}
          title={tab.icon ? tab.label : undefined}
          data-icon={tab.icon ? '' : undefined}
        >
          {tab.icon ?? tab.label}
          {tab.count !== undefined && (
            <Count value={tab.count} highlight={tab.highlight} />
          )}
        </Link>
      ))}
    </nav>
  );
}

export function TabsSkeleton({
  label,
  tabs,
  placement = 'page',
}: {
  label: string;
  tabs: number;
  placement?: TabsPlacement;
}) {
  if (tabs < 2) return null;

  return (
    <nav
      className={`${styles.tabs} ${styles[placement]}`}
      aria-label={label}
      aria-hidden="true"
    >
      {Array.from({ length: tabs }, (_, index) => (
        <span key={index}>
          <SkeletonText width="5rem" size="small" />
        </span>
      ))}
    </nav>
  );
}
