import { useSyncExternalStore } from 'react';

/**
 * One shared clock for the workout's live countdowns (RestBar, WorkoutStrip, hold timer): a single
 * interval runs only while at least one component listens, and every listener reads the same time.
 * Time is read inside the interval, never during render (fixes the old `Date.now` in render).
 */
const TICK_MS = 250;
let now = 0;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function emit() {
  now = Date.now();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) timer = setInterval(emit, TICK_MS);
  // Fresh time for the first frame after mounting (the cached one may be from an earlier listener).
  queueMicrotask(emit);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const read = () => now;
const off = () => () => {};
const zero = () => 0;

/**
 * The current time in ms, refreshed every 250 ms while `on`. Returns 0 when off (nothing counting).
 * Callers clamp with the end timestamp (`secondsLeft` in src/logic/clock.ts), so a stale first frame
 * can never show more than the full rest.
 */
export function useClock(on = true): number {
  return useSyncExternalStore(on ? subscribe : off, on ? read : zero, on ? read : zero);
}
