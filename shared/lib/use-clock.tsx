'use client';

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import {
  FALLBACK_TIME_ZONE,
  localTimeZone,
  TIME_ZONE_COOKIE,
} from './time-zone';

export const RELATIVE_TICK_MS = 30_000;

type Ticker = {
  now: number;
  listeners: Set<() => void>;
  stop: (() => void) | null;
};

const tickers = new Map<number, Ticker>();

function tickerFor(intervalMs: number): Ticker {
  let ticker = tickers.get(intervalMs);
  if (!ticker) {
    ticker = { now: Date.now(), listeners: new Set(), stop: null };
    tickers.set(intervalMs, ticker);
  }
  return ticker;
}

function tick(ticker: Ticker) {
  ticker.now = Date.now();
  ticker.listeners.forEach((listener) => listener());
}

function start(ticker: Ticker, intervalMs: number) {
  const refresh = () => tick(ticker);
  const onVisible = () => {
    if (document.visibilityState === 'visible') refresh();
  };
  const timer = setInterval(refresh, intervalMs);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', refresh);
  refresh();

  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', refresh);
  };
}

function subscribeTo(intervalMs: number) {
  return (listener: () => void) => {
    const ticker = tickerFor(intervalMs);
    ticker.listeners.add(listener);
    if (!ticker.stop) ticker.stop = start(ticker, intervalMs);

    return () => {
      ticker.listeners.delete(listener);
      if (ticker.listeners.size === 0 && ticker.stop) {
        ticker.stop();
        ticker.stop = null;
      }
    };
  };
}

function snapshotOf(intervalMs: number) {
  return () => {
    const ticker = tickerFor(intervalMs);
    const current = Date.now();
    if (current < ticker.now || current - ticker.now >= intervalMs) {
      ticker.now = current;
    }
    return ticker.now;
  };
}

const subscribers = new Map<number, (listener: () => void) => () => void>();
const snapshots = new Map<number, () => number>();

function subscriberFor(intervalMs: number) {
  let subscribe = subscribers.get(intervalMs);
  if (!subscribe) {
    subscribe = subscribeTo(intervalMs);
    subscribers.set(intervalMs, subscribe);
  }
  return subscribe;
}

function snapshotFor(intervalMs: number) {
  let snapshot = snapshots.get(intervalMs);
  if (!snapshot) {
    snapshot = snapshotOf(intervalMs);
    snapshots.set(intervalMs, snapshot);
  }
  return snapshot;
}

const idle = () => () => {};

const TIME_ZONE_MAX_AGE = 60 * 60 * 24 * 365;

type ServerClock = { now: number; timeZone: string | null };

const ServerClockContext = createContext<ServerClock | null>(null);

export function ClockProvider({
  now,
  timeZone,
  children,
}: ServerClock & { children: ReactNode }) {
  useEffect(() => {
    const zone = localTimeZone();
    if (zone === timeZone) return;
    document.cookie = `${TIME_ZONE_COOKIE}=${encodeURIComponent(zone)}; path=/; max-age=${TIME_ZONE_MAX_AGE}; samesite=lax; secure`;
  }, [timeZone]);

  return (
    <ServerClockContext value={{ now, timeZone }}>
      {children}
    </ServerClockContext>
  );
}

export function useClock(intervalMs: number, active = true): number | null {
  const server = useContext(ServerClockContext);
  const serverNow = server?.now ?? null;

  return useSyncExternalStore(
    active ? subscriberFor(intervalMs) : idle,
    snapshotFor(intervalMs),
    () => serverNow,
  );
}

export function useTimeZone(): string | null {
  const server = useContext(ServerClockContext);
  const serverZone = server?.timeZone ?? null;

  return useSyncExternalStore(idle, localTimeZone, () => serverZone);
}

export function useDisplayTimeZone(): string {
  return useTimeZone() ?? FALLBACK_TIME_ZONE;
}
