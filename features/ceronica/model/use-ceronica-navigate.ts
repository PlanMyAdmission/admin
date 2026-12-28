'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import type { CeronicaRedirect } from './types';

export function useCeronicaNavigate() {
  const router = useRouter();

  return useCallback(
    ({ url, target }: CeronicaRedirect) => {
      if (!url) return;

      let destination: URL;
      try {
        destination = new URL(url, window.location.href);
      } catch {
        return;
      }

      if (
        target === 'new_tab' ||
        destination.origin !== window.location.origin
      ) {
        window.open(destination.href, '_blank', 'noopener,noreferrer');
        return;
      }

      router.push(
        `${destination.pathname}${destination.search}${destination.hash}`,
      );
    },
    [router],
  );
}
