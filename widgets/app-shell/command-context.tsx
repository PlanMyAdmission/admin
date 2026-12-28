'use client';

import { createContext, useContext } from 'react';

type CommandState = {
  open: boolean;
  openCommand: () => void;
  closeCommand: () => void;
};

export const CommandContext = createContext<CommandState | null>(null);

export function useCommand() {
  const context = useContext(CommandContext);
  if (!context) {
    throw new Error('useCommand must be used inside CommandContext');
  }
  return context;
}
