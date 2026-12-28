'use client';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

type Calling = { calling: boolean; setCalling: (calling: boolean) => void };

const CallContext = createContext<Calling | null>(null);

export function CallProvider({ children }: { children: ReactNode }) {
  const [calling, setCalling] = useState(false);
  const value = useMemo(() => ({ calling, setCalling }), [calling]);
  return <CallContext value={value}>{children}</CallContext>;
}

export function useCalling(): Calling {
  const context = useContext(CallContext);
  if (!context) throw new Error('useCalling must be used inside CallProvider');
  return context;
}
