import { useSyncExternalStore } from 'react';

/**
 * App-wide coach light state for the frame (the round coach button beside the tab pill):
 * - busy: any coach request is running (chat, after-workout comment, weekly check, block review)
 * - unread: a coach message the user has not opened yet
 * Screens report it; the frame reads it. Phone memory only, nothing is saved.
 */
let busyCount = 0;
let unread = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Wrap a coach call: the coach light turns faster until it settles. Returns the same promise. */
export function withCoachBusy<T>(work: Promise<T>): Promise<T> {
  busyCount += 1;
  emit();
  return work.finally(() => {
    busyCount = Math.max(0, busyCount - 1);
    emit();
  });
}

export function setCoachUnread(on: boolean) {
  if (unread === on) return;
  unread = on;
  emit();
}

export const useCoachBusy = () => useSyncExternalStore(subscribe, () => busyCount > 0, () => false);
export const useCoachUnread = () => useSyncExternalStore(subscribe, () => unread, () => false);
