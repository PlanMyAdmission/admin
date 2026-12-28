'use client';

import { createContext, useContext } from 'react';

type CeronicaState = {
  open: boolean;
  started: boolean;
  openCeronica: () => void;
  closeCeronica: () => void;
  toggle: () => void;
};

export const CeronicaContext = createContext<CeronicaState | null>(null);

export function useCeronica() {
  const context = useContext(CeronicaContext);
  if (!context) {
    throw new Error('useCeronica must be used inside CeronicaContext');
  }
  return context;
}
