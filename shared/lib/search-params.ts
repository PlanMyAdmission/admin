export type SearchParams = Record<string, string | string[] | undefined>;

export function pickParam<const Known extends string>(
  value: string | string[] | undefined,
  known: readonly Known[],
): Known | undefined {
  return known.find((option) => option === value);
}

export function definedParams(
  params: Record<string, string | null | undefined>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(params).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}
