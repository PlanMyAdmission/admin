export const SIDEBAR_COOKIE = 'pma_sidebar_state';
export const CERONICA_COOKIE = 'pma_assistant_open';

const MAX_AGE = 604800;

export function persistShellState(name: string, value: boolean | string) {
  const secure = window.location.protocol === 'https:' ? ';secure' : '';
  document.cookie = `${name}=${value};path=/;max-age=${MAX_AGE};samesite=lax${secure}`;
}
