'use client';

import type { PageActionResult, PageSurface } from '@duvi/page-surface';
import { useCallback, useEffect, useRef } from 'react';

import type { CeronicaAction } from './types';

type PageSurfaceModule = typeof import('@duvi/page-surface');

const ALLOWED = ['read_page', 'scroll_page'];

export function usePageControl() {
  const moduleRef = useRef<PageSurfaceModule | null>(null);
  const surfaceRef = useRef<PageSurface | null>(null);
  const hrefRef = useRef<string | null>(null);

  const release = useCallback(() => {
    surfaceRef.current?.dispose?.();
    surfaceRef.current = null;
    hrefRef.current = null;
  }, []);

  useEffect(() => release, [release]);

  return useCallback(
    async (action: CeronicaAction): Promise<PageActionResult> => {
      if (!ALLOWED.includes(action.name)) {
        return {
          ok: false,
          message:
            'You can read this page but not change it. Tell the person what to do instead.',
        };
      }

      try {
        moduleRef.current ??= await import('@duvi/page-surface');
        const { createPageSurface, runPageAction } = moduleRef.current;

        const href = window.location.href;
        if (surfaceRef.current && hrefRef.current !== href) release();

        if (!surfaceRef.current) {
          surfaceRef.current = createPageSurface();
          hrefRef.current = href;
        }

        return await runPageAction(surfaceRef.current, action);
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error
              ? `Unable to do that on the page: ${err.message}`
              : 'Unable to do that on the page.',
        };
      }
    },
    [release],
  );
}
