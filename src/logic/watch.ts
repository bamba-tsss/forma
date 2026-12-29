// What the phone tells the watch, and how a set ticked on the watch changes it. Pure.
// The watch never decides the order of a workout: it gets the sets still to do as a queue, already in
// order and with the rest after each one, so it can go on alone when the phone is asleep or far away.
import { nextActive, restAfter, type SeqBlock, type SetRef } from './sequence.ts';

/** The set as it will be saved. The watch sends it back untouched: what was on its screen is what is saved. */
export type WatchRow = {
  exercise_id: string; set_index: number; kind: 'normal' | 'warmup';
  weight_kg: number | null; reps: number | null; duration_s: number | null;
};
/** `rest` = seconds to rest after this set; `prep` = seconds to get in position before a timed one. Texts are ready to show (pt-BR). */
export type WatchStep = { key: string; label: string; name: string; value: string; goal: string | null; rest: number; prep: number; row: WatchRow };
export type WatchRest = { endsAt: number; total: number };
export type WatchView = { workoutId: string | null; queue: WatchStep[]; rest: WatchRest | null };
/** `rev` orders the messages; `applied` = ids of watch events already saved here. */
export type WatchState = WatchView & { rev: number; applied: string[] };
/** A set ticked on the watch at `at` (ms). */
export type WatchEvent = { id: string; workoutId: string; key: string; at: number; row: WatchRow };

const KEEP_APPLIED = 60;

/** Stable name of a set (line ids of unticked sets change each time the workout screen loads). */
export const stepKey = (blockKey: string, r: SetRef) => `${blockKey}|${r.warm ? 'w' : 's'}|${r.i}`;

/** The sets still to do from `start`, in the order the workout screen would go through them. */
export function remaining(blocks: SeqBlock[], start: SetRef | null): { ref: SetRef; rest: number }[] {
  const seq = blocks.map((b) => ({ ...b, warm: b.warm.map((s) => ({ ...s })), sets: b.sets.map((s) => ({ ...s })) }));
  const out: { ref: SetRef; rest: number }[] = [];
  let ref = start;
  while (ref) {
    const set = (ref.warm ? seq[ref.b]?.warm : seq[ref.b]?.sets)?.[ref.i];
    if (!set) break;
    const pending = !set.done; // the screen can focus a set that is already done
    set.done = true;
    const n = nextActive(seq, ref);
    if (pending) out.push({ ref, rest: restAfter(seq, ref, n) });
    ref = n.next;
  }
  return out;
}

/** The rest that a set ticked at `at` starts, or null when it is over already (the event arrived late). */
export function restFrom(at: number, secs: number, now: number): WatchRest | null {
  const endsAt = at + secs * 1000;
  return secs > 0 && endsAt > now ? { endsAt, total: secs } : null;
}

/** The state once `ev` is saved: its set leaves the queue, its rest runs, its id is confirmed to the watch. */
export function applyEvent(s: WatchState, ev: WatchEvent, now: number): WatchState {
  const applied = [...s.applied.filter((x) => x !== ev.id), ev.id].slice(-KEEP_APPLIED);
  const step = s.workoutId === ev.workoutId ? s.queue.find((q) => q.key === ev.key) : undefined;
  if (!step) return { ...s, applied };
  const queue = s.queue.filter((q) => q !== step);
  return { ...s, applied, queue, rest: queue.length ? restFrom(ev.at, step.rest, now) : null };
}
