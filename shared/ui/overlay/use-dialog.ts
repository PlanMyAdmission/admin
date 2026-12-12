'use client';

import { useLayoutEffect, useRef } from 'react';
import { registerOpenDrawer } from './drawer-registry';

export function useDialog(open: boolean, trackDrawer = true, modal = true) {
  const ref = useRef<HTMLDialogElement>(null);
  const session = useRef<{ finish: () => void; generation: number } | null>(
    null,
  );

  useLayoutEffect(() => () => session.current?.finish(), []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      dialog.removeAttribute('data-closing');
      if (session.current) {
        session.current.generation += 1;
        return;
      }
      const previouslyFocused = document.activeElement;
      const keyboardFocus =
        previouslyFocused instanceof HTMLElement &&
        previouslyFocused.matches(':focus-visible');
      const registration = trackDrawer ? registerOpenDrawer() : null;
      dialog.toggleAttribute('data-nested', (registration?.depth ?? 1) > 1);
      const current = {
        generation: 0,
        finish: () => {
          if (session.current !== current) return;
          session.current = null;
          dialog.close();
          dialog.removeAttribute('data-closing');
          dialog.removeAttribute('data-nested');
          registration?.release();
          if (
            keyboardFocus &&
            previouslyFocused instanceof HTMLElement &&
            previouslyFocused.isConnected
          )
            previouslyFocused.focus({ preventScroll: true });
        },
      };
      session.current = current;
      if (modal) dialog.showModal();
      else dialog.show();
      dialog.focus({ preventScroll: true });
      return;
    }
    const current = session.current;
    if (!current) return;
    const generation = ++current.generation;
    dialog.setAttribute('data-closing', '');
    const animations = dialog
      .getAnimations({ subtree: true })
      .filter((animation) => {
        const effect = animation.effect;
        return (
          effect instanceof KeyframeEffect &&
          (effect.target === dialog ||
            effect.target === dialog.firstElementChild)
        );
      });
    void Promise.allSettled(
      animations.map((animation) => animation.finished),
    ).then(() => {
      if (session.current === current && current.generation === generation)
        current.finish();
    });
  }, [open, trackDrawer, modal]);

  return ref;
}
