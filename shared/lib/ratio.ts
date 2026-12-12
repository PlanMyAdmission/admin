export function rateOf(part: number, whole: number): number | null {
  return whole > 0 ? part / whole : null;
}

export function changeOf(
  current: number | null | undefined,
  previous: number | null | undefined,
): number | null {
  if (current == null || previous == null || previous === 0) return null;
  return (current - previous) / previous;
}

export function pointsOf(
  current: number | null | undefined,
  previous: number | null | undefined,
): number | null {
  if (current == null || previous == null) return null;
  return current - previous;
}
