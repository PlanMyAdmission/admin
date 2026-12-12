type SaveState = {
  pending: boolean;
  saved: boolean;
  error: string | null;
};

export function saveHint(state: SaveState, dirty: boolean, idle = ''): string {
  if (state.error) return state.error;
  if (state.pending) return 'Saving…';
  if (state.saved) return 'Saved.';
  if (dirty) return 'Unsaved changes.';
  return idle;
}
