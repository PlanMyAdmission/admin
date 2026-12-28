'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { CeronicaContext } from '@/features/ceronica';
import { useDrawerOpen } from '@/shared/ui/overlay/drawer-registry';
import { CommandContext } from './command-context';
import { CERONICA_COOKIE, SIDEBAR_COOKIE, persistShellState } from './cookies';
import { SidebarContext } from './sidebar-context';

const MOBILE = '(max-width: 68.75rem)';

const SIDEBAR_SHORTCUT = 'b';
const CERONICA_SHORTCUT = 'j';
const COMMAND_SHORTCUT = 'k';

const matches = (query: string) => window.matchMedia(query).matches;

export function ShellProviders({
  defaultCollapsed,
  defaultCeronicaOpen,
  assistant,
  children,
}: {
  defaultCollapsed: boolean;
  defaultCeronicaOpen: boolean;
  assistant: boolean;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [openMobile, setOpenMobile] = useState(false);
  const [ceronicaOpen, setCeronicaOpen] = useState(defaultCeronicaOpen);
  const [ceronicaStarted, setCeronicaStarted] = useState(defaultCeronicaOpen);
  const [commandOpen, setCommandOpen] = useState(false);

  const collapsedRef = useRef(collapsed);
  const openMobileRef = useRef(openMobile);
  const ceronicaOpenRef = useRef(ceronicaOpen);
  const drawerOpen = useDrawerOpen();

  const collapse = useCallback((next: boolean) => {
    collapsedRef.current = next;
    setCollapsed(next);
  }, []);

  const showMobileSidebar = useCallback((next: boolean) => {
    openMobileRef.current = next;
    setOpenMobile(next);
  }, []);

  const closeCeronica = useCallback(() => {
    if (!ceronicaOpenRef.current) return;
    ceronicaOpenRef.current = false;
    setCeronicaOpen(false);
    persistShellState(CERONICA_COOKIE, false);
  }, []);

  const openCeronica = useCallback(() => {
    if (ceronicaOpenRef.current) return;
    ceronicaOpenRef.current = true;
    setCeronicaOpen(true);
    setCeronicaStarted(true);
    persistShellState(CERONICA_COOKIE, true);

    showMobileSidebar(false);
  }, [showMobileSidebar]);

  const toggleCeronica = useCallback(() => {
    if (ceronicaOpenRef.current) closeCeronica();
    else openCeronica();
  }, [openCeronica, closeCeronica]);

  const toggleSidebar = useCallback(() => {
    if (matches(MOBILE)) {
      showMobileSidebar(!openMobileRef.current);
      return;
    }

    const next = !collapsedRef.current;
    collapse(next);
    persistShellState(SIDEBAR_COOKIE, next);
  }, [collapse, showMobileSidebar]);

  const openCommand = useCallback(() => {
    setCommandOpen(true);
    showMobileSidebar(false);
  }, [showMobileSidebar]);

  const closeCommand = useCallback(() => setCommandOpen(false), []);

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
        return;
      }

      if (assistant && event.key === CERONICA_SHORTCUT) {
        event.preventDefault();
        toggleCeronica();
        return;
      }

      if (event.key === COMMAND_SHORTCUT) {
        event.preventDefault();
        openCommand();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleSidebar, toggleCeronica, openCommand, drawerOpen, assistant]);

  const sidebar = useMemo(
    () => ({
      collapsed,
      openMobile,
      setOpenMobile: showMobileSidebar,
      toggle: toggleSidebar,
    }),
    [collapsed, openMobile, showMobileSidebar, toggleSidebar],
  );

  const ceronica = useMemo(
    () => ({
      open: ceronicaOpen,
      started: ceronicaStarted,
      openCeronica,
      closeCeronica,
      toggle: toggleCeronica,
    }),
    [
      ceronicaOpen,
      ceronicaStarted,
      openCeronica,
      closeCeronica,
      toggleCeronica,
    ],
  );

  const command = useMemo(
    () => ({ open: commandOpen, openCommand, closeCommand }),
    [commandOpen, openCommand, closeCommand],
  );

  return (
    <SidebarContext value={sidebar}>
      <CeronicaContext value={ceronica}>
        <CommandContext value={command}>{children}</CommandContext>
      </CeronicaContext>
    </SidebarContext>
  );
}
