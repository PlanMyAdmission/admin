const HOUR = 60;
const DAY = 24 * HOUR;
const TICKS = 3;
const STEPS = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 50];

export type Scale = { top: number; ticks: { value: number; label: string }[] };

function unitFor(largest: number, duration: boolean) {
  if (!duration) return { size: 1, name: '' };
  if (largest <= 90) return { size: 1, name: ' min' };
  if (largest <= 3 * DAY) return { size: HOUR, name: ' h' };
  return { size: DAY, name: ' d' };
}

function stepFor(raw: number): number {
  let factor = 1;
  for (;;) {
    const step = STEPS.find((candidate) => candidate * factor >= raw);
    if (step) return step * factor;
    factor *= 10;
  }
}

export function scaleFor(values: number[], duration: boolean): Scale {
  const largest = Math.max(1, ...values);
  const { size, name } = unitFor(largest, duration);
  const step = stepFor(largest / size / TICKS);
  const count = Math.ceil(largest / size / step);
  return {
    top: count * step * size,
    ticks: Array.from({ length: count + 1 }, (_, index) => ({
      value: index * step * size,
      label: `${index * step}${index ? name : ''}`,
    })),
  };
}
