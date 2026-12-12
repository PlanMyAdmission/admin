export type SearchChange = Record<string, string | null>;

export function withSearchParams(href: string, change: SearchChange): string {
  const url = new URL(href, 'http://local');
  Object.entries(change).forEach(([name, value]) => {
    if (value === null) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  });
  return `${url.pathname}${url.search}`;
}

export function pushSearchParams(change: SearchChange) {
  window.history.pushState(
    null,
    '',
    withSearchParams(window.location.href, change),
  );
}

export function replaceSearchParams(change: SearchChange) {
  window.history.replaceState(
    null,
    '',
    withSearchParams(window.location.href, change),
  );
}
