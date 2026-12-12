'use client';

import { useSyncExternalStore } from 'react';

let current: HTMLElement | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function registerWorkspace(node: HTMLElement | null) {
  if (!node) return;
  current = node;
  notify();
  return () => {
    if (current !== node) return;
    current = null;
    notify();
  };
}

export function useWorkspaceElement(): HTMLElement | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
