'use client';

import { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFormatter } from 'next-intl';

import styles from './SeriesChart.module.css';

export type SeriesTone = 'accent' | 'success' | 'warning' | 'muted';

export type SeriesFormat = 'count' | 'percent' | 'currency' | 'credits';

export type SeriesGranularity = 'hour' | 'day' | 'week' | 'month';

export type SeriesSize = 'regular' | 'compact';

type ChartSeries = { key: string; label: string; tone: SeriesTone };

export type ChartRow = { date: string } & Record<
  string,
  number | string | null
>;

const COLORS: Record<SeriesTone, string> = {
  accent: 'var(--color-accent)',
  success: 'var(--color-success-fill)',
  warning: 'var(--color-warning-fill)',
  muted: 'var(--color-neutral-fill)',
};

const DATE_FORMATS = {
  hour: 'chartHour',
  day: 'chartDay',
  week: 'chartDay',
  month: 'chartMonth',
} as const;

const TICK_FORMATS = {
  count: 'chartTick',
  percent: 'percent',
  currency: 'currency',
  credits: 'chartTick',
} as const;

const VALUE_FORMATS = {
  count: 'chartValue',
  percent: 'percent',
  currency: 'currency',
  credits: 'credits',
} as const;

const axis = {
  tick: { fill: 'var(--color-text-subtle)', fontSize: 12 },
  tickLine: false,
};

function hasValues(
  rows: ChartRow[],
  series: ChartSeries[],
  format: SeriesFormat,
): boolean {
  return rows.some((row) =>
    series.some((item) => {
      const value = row[item.key];
      return typeof value === 'number' && (format === 'percent' || value !== 0);
    }),
  );
}

export function SeriesChart({
  label,
  rows,
  series,
  kind = 'line',
  format = 'count',
  granularity,
  size = 'regular',
  empty,
}: {
  label: string;
  rows: ChartRow[];
  series: ChartSeries[];
  kind?: 'line' | 'area' | 'stacked';
  format?: SeriesFormat;
  granularity: SeriesGranularity;
  size?: SeriesSize;
  empty: string;
}) {
  const formatter = useFormatter();
  const fillId = useId().replaceAll(':', '');
  const formatDate = (value: string) =>
    formatter.dateTime(new Date(value), DATE_FORMATS[granularity]);

  if (!hasValues(rows, series, format)) {
    return <p className={styles.empty}>{empty}</p>;
  }

  const shared = {
    data: rows,
    margin: { top: 8, right: 12, bottom: 0, left: 0 },
    accessibilityLayer: true,
  };
  const xAxis = (
    <XAxis
      dataKey="date"
      interval="preserveStartEnd"
      minTickGap={32}
      axisLine={{ stroke: 'var(--color-border-soft)' }}
      tickLine={axis.tickLine}
      tick={axis.tick}
      tickFormatter={formatDate}
    />
  );
  const yAxis = (
    <YAxis
      width="auto"
      allowDecimals={format !== 'count'}
      domain={format === 'percent' ? [0, 1] : [0, 'auto']}
      axisLine={false}
      tickLine={axis.tickLine}
      tick={axis.tick}
      tickFormatter={(value) =>
        formatter.number(Number(value), TICK_FORMATS[format])
      }
    />
  );
  const tooltip = (
    <Tooltip
      cursor={
        kind === 'stacked'
          ? { fill: 'var(--color-bg-sunken)' }
          : { stroke: 'var(--color-border)', strokeWidth: 1 }
      }
      contentStyle={{
        background: 'var(--color-bg-high)',
        border: 'var(--border-hairline-width) solid var(--color-border)',
        borderRadius: 'var(--radius-control)',
        fontSize: 'var(--font-size-small)',
        color: 'var(--color-text-primary)',
      }}
      labelStyle={{ color: 'var(--color-text-muted)' }}
      labelFormatter={(value) =>
        typeof value === 'string' ? formatDate(value) : value
      }
      formatter={(value, name) => [
        formatter.number(Number(value), VALUE_FORMATS[format]),
        name,
      ]}
    />
  );
  const grid = (
    <CartesianGrid vertical={false} stroke="var(--color-border-soft)" />
  );

  return (
    <div className={styles.wrap}>
      {series.length > 1 && (
        <ul className={styles.legend}>
          {series.map((item) => (
            <li key={item.key}>
              <span
                className={styles.swatch}
                data-kind={kind}
                style={{ background: COLORS[item.tone] }}
              />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      <div
        className={styles.chart}
        data-size={size}
        role="img"
        aria-label={label}
      >
        <ResponsiveContainer width="100%" height="100%">
          {kind === 'stacked' ? (
            <BarChart {...shared}>
              {grid}
              {xAxis}
              {yAxis}
              {tooltip}
              {series.map((item) => (
                <Bar
                  key={item.key}
                  dataKey={item.key}
                  name={item.label}
                  stackId="total"
                  fill={COLORS[item.tone]}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          ) : kind === 'area' ? (
            <AreaChart {...shared}>
              <defs>
                {series.map((item) => (
                  <linearGradient
                    key={item.key}
                    id={`${fillId}-${item.key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={COLORS[item.tone]}
                      stopOpacity={0.28}
                    />
                    <stop
                      offset="100%"
                      stopColor={COLORS[item.tone]}
                      stopOpacity={0}
                    />
                  </linearGradient>
                ))}
              </defs>
              {grid}
              {xAxis}
              {yAxis}
              {tooltip}
              {series.map((item) => (
                <Area
                  key={item.key}
                  type="linear"
                  dataKey={item.key}
                  name={item.label}
                  stroke={COLORS[item.tone]}
                  strokeWidth={2}
                  fill={`url(#${fillId}-${item.key})`}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          ) : (
            <LineChart {...shared}>
              {grid}
              {xAxis}
              {yAxis}
              {tooltip}
              {series.map((item) => (
                <Line
                  key={item.key}
                  type="linear"
                  dataKey={item.key}
                  name={item.label}
                  stroke={COLORS[item.tone]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
