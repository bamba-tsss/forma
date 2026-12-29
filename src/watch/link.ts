import { requireOptionalNativeModule } from 'expo-modules-core';
import { AppState, Platform } from 'react-native';
import { newId, one, upsert } from '../db';
import { workoutSets } from '../data';
import type { Workout } from '../logic/types';
import { applyEvent, type WatchEvent, type WatchState, type WatchView } from '../logic/watch';

/**
 * The Forma watch app (watch/, Wear OS). The phone sends it the sets still to do and the running rest;
 * it sends back the sets ticked on the wrist. Native side: modules/watch-link, which keeps every event
 * on disk until `remove`, so a set ticked with the app closed is saved the next time it opens.
 * Direct phone <-> watch messages, only while the watch is close by. No Google Fit or Health Connect.
 *
 * Needs an APK with the module (1.3.0+). On the web preview everything here quietly does nothing.
 */
type Native = {
  publish(json: string): void;
  state(): string | null;
  inbox(): string;
  remove(id: string): void;
  addListener(name: 'onInbox', f: () => void): { remove(): void };
};
const W: Native | null = Platform.OS === 'android' ? requireOptionalNativeModule<Native>('WatchLink') : null;

const EMPTY: WatchState = { workoutId: null, queue: [], rest: null, rev: 0, applied: [] };
let state: WatchState | null = null;
/** The open workout screen, which ticks its own sets; `given` = events it already has. */
let screen: { workoutId: string; onEvent: (ev: WatchEvent) => void; given: Set<string> } | null = null;

function current(): WatchState {
  if (!state) {
    try {
      state = { ...EMPTY, ...JSON.parse(W?.state() ?? '{}') };
    } catch {
      state = EMPTY;
    }
  }
  return state!;
}

function send(next: WatchState) {
  state = { ...next, rev: Math.max(Date.now(), current().rev + 1) };
  W?.publish(JSON.stringify(state));
}

let waiting: ReturnType<typeof setTimeout> | null = null;
let latest: WatchView | null = null;
function flush() {
  if (waiting) clearTimeout(waiting);
  waiting = null;
  const v = latest;
  latest = null;
  if (!v) return;
  const { workoutId, queue, rest } = current();
  if (JSON.stringify({ workoutId, queue, rest }) !== JSON.stringify(v)) send({ ...current(), ...v });
}

/** What the workout screen shows now. Grouped while the screen is on (a dial changes many times a second). */
export function publishWatch(v: WatchView) {
  if (!W) return;
  latest = v;
  // Behind the lock screen timers stop, so send at once.
  if (AppState.currentState !== 'active') flush();
  else if (!waiting) waiting = setTimeout(flush, 250);
}

/** The workout ended or was deleted. */
export function clearWatch(workoutId: string) {
  if (!W) return;
  latest = null;
  if (current().workoutId === workoutId) send({ ...current(), workoutId: null, queue: [], rest: null });
}

/** `ev` is in the database: tell the watch and forget it. */
export function confirmWatch(ev: WatchEvent) {
  if (!W) return;
  send(applyEvent(current(), ev, Date.now()));
  W.remove(ev.id);
}

/** While a workout is on screen, its sets are ticked there. Returns the clean-up. */
export function attachWorkout(workoutId: string, onEvent: (ev: WatchEvent) => void): () => void {
  if (!W) return () => {};
  const mine = { workoutId, onEvent, given: new Set<string>() };
  screen = mine;
  drain();
  return () => {
    if (screen === mine) screen = null;
    flush();
    drain();
  };
}

/** No screen open for it: save the set straight into the database, unless that set is there already. */
async function saveDirect(ev: WatchEvent) {
  const w = await one<Workout>('workouts', ev.workoutId);
  if (!w || w.deleted) return;
  const { exercise_id, set_index, kind } = ev.row;
  const there = (await workoutSets(ev.workoutId)).some((s) => s.exercise_id === exercise_id && s.set_index === set_index && s.kind === kind);
  if (!there) await upsert('sets', { id: newId(), workout_id: ev.workoutId, ...ev.row, rpe: null });
}

let running: Promise<void> = Promise.resolve();
function drain() {
  running = running.then(async () => {
    if (!W) return;
    const events: WatchEvent[] = JSON.parse(W.inbox());
    for (const ev of events) {
      if (current().applied.includes(ev.id)) {
        W.remove(ev.id);
      } else if (screen && screen.workoutId === ev.workoutId) {
        if (screen.given.has(ev.id)) continue;
        screen.given.add(ev.id);
        screen.onEvent(ev);
      } else {
        await saveDirect(ev);
        confirmWatch(ev);
      }
    }
  }).catch(() => {}); // kept in the inbox: tried again on the next event or app start
}

let started = false;
/** Once, when the database is ready. */
export function startWatchLink() {
  if (!W || started) return;
  started = true;
  W.addListener('onInbox', drain);
  AppState.addEventListener('change', (st) => { if (st !== 'active') flush(); });
  drain();
  running.then(async () => {
    // A workout finished or deleted elsewhere must not stay on the watch.
    const id = current().workoutId;
    if (!id) return;
    const w = await one<Workout>('workouts', id);
    if (!w || w.deleted || w.ended_at) clearWatch(id);
  }).catch(() => {});
}
