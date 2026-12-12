export type CursorPage = {
  has_more: boolean;
  next_offset_id: string | null;
};

export function nextCursor(page: CursorPage): string | null {
  return page.has_more ? page.next_offset_id : null;
}

type QueryValue = string | number | readonly string[] | undefined;

export function cursorQuery(options: {
  limit?: number;
  cursor?: string;
  params?: Record<string, QueryValue>;
}): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value === undefined) continue;
    const values: readonly (string | number)[] = Array.isArray(value)
      ? value
      : [value as string | number];
    for (const item of values) query.append(key, String(item));
  }
  if (options.limit) query.set('limit', String(options.limit));
  if (options.cursor) query.set('offset_id', options.cursor);
  const search = query.toString();
  return search ? `?${search}` : '';
}
