'use client';

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

import type { LeadStats } from '@/entities/lead';
import { shortDate } from '@/shared/lib/calendar';
import { PanelEmpty } from '@/shared/ui/layout/Panel';
import { figureText, spanLabel, type Figure } from '../model/figures';
import { scaleFor } from '../model/scale';
import styles from './overview.module.css';

const HEIGHT = 200;
const BASE = 170;
const TOP = 14;
const AXIS = 44;
const LABEL_ROOM = 56;
const MAX_BAR = 20;
const RADIUS = 4;

function barPath(x: number, y: number, width: number): string {
  const r = Math.min(RADIUS, BASE - y, width / 2);
  return `M${x} ${BASE}V${y + r}q0-${r} ${r}-${r}h${width - 2 * r}q${r} 0 ${r} ${r}V${BASE}z`;
}

export function FigureChart({
  figure,
  series,
}: {
  figure: Figure;
  series: LeadStats['series'];
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const values = series.map((bucket) => bucket[figure.key]);
  const empty = values.every((value) => !value);
  const scale = scaleFor(
    values.map((value) => value ?? 0),
    figure.duration ?? false,
  );
  const slot = Math.max(0, width - AXIS) / series.length;
  const bar = Math.min(MAX_BAR, slot * 0.58);
  const every = slot > 0 ? Math.ceil(LABEL_ROOM / slot) : 1;
  const middle = (index: number) => AXIS + (index + 0.5) * slot;
  const height = (value: number) => BASE - (value / scale.top) * (BASE - TOP);
  const valueText = (index: number) =>
    figure.duration && values[index] === null
      ? 'No calls'
      : figureText(figure, values[index]);

  function onKeyDown(event: KeyboardEvent) {
    const last = series.length - 1;
    const next = {
      ArrowLeft: Math.max(0, (active ?? last + 1) - 1),
      ArrowRight: Math.min(last, (active ?? last - 1) + 1),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
  }

  function onPointerMove(event: PointerEvent) {
    const left = event.currentTarget.getBoundingClientRect().left;
    const index = Math.floor((event.clientX - left - AXIS) / slot);
    setActive(index >= 0 && index < series.length ? index : null);
  }

  return (
    <div className={styles.chart}>
      <div ref={frameRef} className={styles.frame}>
        {empty ? (
          <div className={styles.nothing}>
            <PanelEmpty
              title={`${figure.nothing} in this period`}
              description="Try a longer one."
            />
          </div>
        ) : (
          width > 0 && (
            <svg
              width={width}
              height={HEIGHT}
              role="img"
              tabIndex={0}
              aria-label={`${figure.label} over time. Use the arrow keys to read each bar.`}
              onKeyDown={onKeyDown}
              onFocus={() => setActive((index) => index ?? series.length - 1)}
              onBlur={() => setActive(null)}
              onPointerMove={onPointerMove}
              onPointerLeave={() => setActive(null)}
            >
              {scale.ticks.map((tick) => (
                <g key={tick.value}>
                  <line
                    className={styles.grid}
                    x1={AXIS}
                    x2={width}
                    y1={height(tick.value)}
                    y2={height(tick.value)}
                  />
                  <text
                    x={AXIS - 8}
                    y={height(tick.value) + 4}
                    textAnchor="end"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}
              {series.map((bucket, index) => {
                const value = values[index];
                return (
                  <g key={bucket.from}>
                    {value ? (
                      <path
                        className={styles.mark}
                        data-active={index === active || undefined}
                        d={barPath(middle(index) - bar / 2, height(value), bar)}
                      />
                    ) : null}
                    {(series.length - 1 - index) % every === 0 && (
                      <text
                        x={Math.min(middle(index), width - 18)}
                        y={BASE + 22}
                        textAnchor="middle"
                      >
                        {shortDate(bucket.from)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          )
        )}
        {active !== null && !empty && (
          <div
            className={styles.tip}
            role="status"
            style={{
              left: Math.min(Math.max(middle(active), 56), width - 56),
              top: height(values[active] ?? 0) - 6,
            }}
          >
            <strong>{valueText(active)}</strong>
            {spanLabel(series[active])}
          </div>
        )}
      </div>
    </div>
  );
}
