import { flushSync } from 'react-dom';

export function withViewTransition(update: () => void) {
  if (!('startViewTransition' in document)) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}
