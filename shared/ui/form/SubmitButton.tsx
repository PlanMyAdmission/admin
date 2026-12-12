'use client';

import { Button } from '../action/Button';

export function SubmitButton({
  pending,
  children,
  pendingLabel,
}: {
  pending: boolean;
  children: string;
  pendingLabel: string;
}) {
  return (
    <Button
      variant="primary"
      size="large"
      block
      type="submit"
      pending={pending}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}
