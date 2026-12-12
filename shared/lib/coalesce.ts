export function coalesce(task: () => Promise<void>): () => void {
  let running = false;
  let again = false;

  async function drain() {
    running = true;
    try {
      do {
        again = false;
        await task();
      } while (again);
    } finally {
      running = false;
    }
  }

  return () => {
    if (running) {
      again = true;
      return;
    }
    void drain();
  };
}
