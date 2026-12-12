'use client';

import { useSyncExternalStore } from 'react';

let openCount = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function registerOpenDrawer(): {
  depth: number;
  release: () => void;
} {
  openCount += 1;
  const depth = openCount;
  emit();

  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    openCount -= 1;
    emit();
  };

  return { depth, release };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const isOpen = () => openCount > 0;
const isOpenOnServer = () => false;

export function useDrawerOpen(): boolean {
  return useSyncExternalStore(subscribe, isOpen, isOpenOnServer);
}
