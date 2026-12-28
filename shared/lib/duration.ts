const HOUR = 60;
const DAY = 24 * HOUR;

export function durationLabel(minutes: number): string {
  const rounded = Math.max(0, Math.round(minutes));
  if (rounded < HOUR) return `${rounded} min`;
  if (rounded < DAY) {
    const rest = rounded % HOUR;
    const hours = `${Math.floor(rounded / HOUR)} h`;
    return rest ? `${hours} ${rest} min` : hours;
  }
  const days = Math.floor(rounded / DAY);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}
