'use client';

import { useCommand } from './command-context';
import { CommandMenu } from './CommandMenu';

export function CommandLayer({
  admin,
  assistant,
}: {
  admin: boolean;
  assistant: boolean;
}) {
  const { open, closeCommand } = useCommand();
  if (!open) return null;

  return (
    <CommandMenu admin={admin} assistant={assistant} onClose={closeCommand} />
  );
}
