'use client';

import { useLayoutEffect } from 'react';

import { applyThemeChoice, watchThemeSources } from '@/shared/lib/theme';

export function ThemeSync() {
  useLayoutEffect(() => {
    applyThemeChoice();
    return watchThemeSources();
  }, []);

  return null;
}
