'use client';

import { useEffect, useLayoutEffect, type RefObject } from 'react';

function fit(input: HTMLTextAreaElement) {
  input.style.height = '';
  if (!input.value) return;
  const borderHeight = input.offsetHeight - input.clientHeight;
  input.style.height = `${input.scrollHeight + borderHeight}px`;
}

export function useAutosize(
  ref: RefObject<HTMLTextAreaElement | null>,
  value: string,
) {
  useLayoutEffect(() => {
    if (ref.current) fit(ref.current);
  }, [ref, value]);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;

    let width = input.clientWidth;
    const observer = new ResizeObserver(() => {
      if (input.clientWidth === width) return;
      width = input.clientWidth;
      fit(input);
    });
    observer.observe(input);
    return () => observer.disconnect();
  }, [ref]);
}
