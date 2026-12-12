'use client';

import { useState, type DragEvent } from 'react';

function carriesFiles(event: DragEvent) {
  return Array.from(event.dataTransfer.types).includes('Files');
}

export function useFileDrop(
  onFiles: (files: File[]) => void,
  { enabled = true, contained = false } = {},
) {
  const [dragging, setDragging] = useState(false);

  const handlers = {
    onDragOver(event: DragEvent<HTMLElement>) {
      if (!enabled || !carriesFiles(event)) return;
      event.preventDefault();
      if (contained) event.stopPropagation();
      setDragging(true);
    },
    onDragLeave(event: DragEvent<HTMLElement>) {
      const next = event.relatedTarget;
      if (next instanceof Node && event.currentTarget.contains(next)) return;
      setDragging(false);
    },
    onDrop(event: DragEvent<HTMLElement>) {
      if (!enabled || !carriesFiles(event)) return;
      event.preventDefault();
      if (contained) event.stopPropagation();
      setDragging(false);
      const files = Array.from(event.dataTransfer.files);
      if (files.length > 0) onFiles(files);
    },
  };

  return { dragging: enabled && dragging, handlers };
}
