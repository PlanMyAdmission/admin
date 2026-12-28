'use client';

import { useSyncExternalStore } from 'react';

export type Toast = { id: number; message: string; undo?: () => void };

const listeners = new Set<() => void>();
let current: Toast | null = null;
let last = 0;

function set(next: Toast | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

export function showToast(message: string, undo?: () => void) {
  last += 1;
  set({ id: last, message, undo });
}

export function dismissToast(id: number) {
  if (current?.id === id) set(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useToast(): Toast | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
