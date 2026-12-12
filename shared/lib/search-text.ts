export const SEARCH_PARAM = 'q';
export const SEARCH_MIN = 3;
export const SEARCH_MAX = 100;

export function readSearchText(
  value: string | string[] | undefined | null,
): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length >= SEARCH_MIN && text.length <= SEARCH_MAX ? text : null;
}
