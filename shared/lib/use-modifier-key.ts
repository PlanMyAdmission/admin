'use client';

import { useSyncExternalStore } from 'react';

const APPLE = /Mac|iPhone|iPad|iPod/;

function subscribe() {
  return () => {};
}

function clientLabel(): string {
  return APPLE.test(navigator.userAgent) ? '⌘' : 'Ctrl';
}

function serverLabel(): string {
  return '⌘';
}

export function useModifierKey(): string {
  return useSyncExternalStore(subscribe, clientLabel, serverLabel);
}
