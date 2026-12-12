import { Skeleton } from './Skeleton';

const HEIGHTS = {
  small: 'var(--layout-control-height-small)',
  compact: 'var(--layout-control-height-compact)',
  large: 'var(--layout-control-height)',
} as const;

export function SkeletonControl({
  width,
  size = 'compact',
}: {
  width?: string;
  size?: keyof typeof HEIGHTS;
}) {
  return (
    <Skeleton
      width={width}
      height={HEIGHTS[size]}
      radius="var(--radius-control)"
    />
  );
}
