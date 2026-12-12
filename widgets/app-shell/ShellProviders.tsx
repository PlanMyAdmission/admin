'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useDrawerOpen } from '@/shared/ui/overlay/drawer-registry';
import { SIDEBAR_COOKIE, persistShellState } from './cookies';
import { SidebarContext } from './sidebar-context';

const MOBILE = '(max-width: 68.75rem)';

const SIDEBAR_SHORTCUT = 'b';

const matches = (query: string) => window.matchMedia(query).matches;

export function ShellProviders({
  defaultCollapsed,
  children,
}: {
  defaultCollapsed: boolean;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [openMobile, setOpenMobile] = useState(false);

  const collapsedRef = useRef(collapsed);
  const openMobileRef = useRef(openMobile);
  const drawerOpen = useDrawerOpen();

  const collapse = useCallback((next: boolean) => {
    collapsedRef.current = next;
    setCollapsed(next);
  }, []);

  const showMobileSidebar = useCallback((next: boolean) => {
    openMobileRef.current = next;
    setOpenMobile(next);
  }, []);

  const toggleSidebar = useCallback(() => {
    if (matches(MOBILE)) {
      showMobileSidebar(!openMobileRef.current);
      return;
    }

    const next = !collapsedRef.current;
    collapse(next);
    persistShellState(SIDEBAR_COOKIE, next);
  }, [collapse, showMobileSidebar]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!event.metaKey && !event.ctrlKey) return;
      if (drawerOpen) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      )
        return;

      if (event.key === SIDEBAR_SHORTCUT) {
        event.preventDefault();
        toggleSidebar();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleSidebar, drawerOpen]);

  const sidebar = useMemo(
    () => ({
      collapsed,
      openMobile,
      setOpenMobile: showMobileSidebar,
      toggle: toggleSidebar,
    }),
    [collapsed, openMobile, showMobileSidebar, toggleSidebar],
  );

  return <SidebarContext value={sidebar}>{children}</SidebarContext>;
}
