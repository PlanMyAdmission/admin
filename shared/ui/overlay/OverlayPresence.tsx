'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export function OverlayPresence({ children }: { children: ReactNode }) {
  const [retained, setRetained] = useState(children);
  const host = useRef<HTMLDivElement>(null);
  const open = Boolean(children);
  if (children && children !== retained) setRetained(children);

  useEffect(() => {
    if (open) return;
    const dialog = host.current?.querySelector('dialog');
    if (!dialog) return;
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
    let cancelled = false;
    void Promise.allSettled(
      animations.map((animation) => animation.finished),
    ).then(() => {
      if (!cancelled) setRetained(null);
    });
    return () => {
      cancelled = true;
      dialog.removeAttribute('data-closing');
    };
  }, [open]);

  return (
    <div ref={host} data-overlay-presence style={{ display: 'contents' }}>
      {children || retained}
    </div>
  );
}
