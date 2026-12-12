'use client';

import { useEffect, useRef, type RefObject } from 'react';

const LOOKAHEAD = '240px';

export function useWhenVisible(
  ref: RefObject<Element | null>,
  onVisible: () => void,
  active: boolean,
  root?: RefObject<Element | null>,
) {
  const callback = useRef(onVisible);

  useEffect(() => {
    callback.current = onVisible;
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || !active) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current();
      },
      { root: root?.current ?? null, rootMargin: LOOKAHEAD },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, root, active]);
}
