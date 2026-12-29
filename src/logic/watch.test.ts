import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextActive, type SeqBlock } from './sequence.ts';
import { applyEvent, remaining, restFrom, stepKey, type WatchEvent, type WatchState, type WatchStep } from './watch.ts';

const blk = (sets: number, warm = 0, superset: number | null = null, rest_s = 90): SeqBlock => ({
  superset, rest_s,
  warm: Array.from({ length: warm }, () => ({ done: false })),
  sets: Array.from({ length: sets }, () => ({ done: false })),
});
const show = (blocks: SeqBlock[], start = { b: 0, i: 0, warm: false }) =>
  remaining(blocks, start).map(({ ref, rest }) => `${ref.b}${ref.warm ? 'W' : 'S'}${ref.i + 1}:${rest}`);

test('the queue follows the workout order, with the rest after each set and none after the last', () => {
  assert.deepEqual(show([blk(2, 1), blk(1)], { b: 0, i: 0, warm: true }), ['0W1:60', '0S1:90', '0S2:90', '1S1:0']);
});

test('a bi-set hops without rest and rests its longest rest at the end of the round', () => {
  assert.deepEqual(show([blk(2, 0, 0, 0), blk(2, 0, 0, 75)]), ['0S1:0', '1S1:75', '0S2:0', '1S2:0']);
});

test('starting in the middle comes back for the skipped sets, and done sets are left out', () => {
  const w = [blk(1), blk(2)];
  w[1].sets[0].done = true;
  assert.deepEqual(show(w, { b: 1, i: 1, warm: false }), ['1S2:90', '0S1:0']);
  assert.deepEqual(show(w, { b: 1, i: 0, warm: false }), ['1S2:90', '0S1:0']); // focused on a done set
  assert.equal(w[0].sets[0].done, false); // the workout itself is not touched
  assert.deepEqual(remaining(w, null), []);
});

test('the first of the queue is what the screen moves to', () => {
  const w = [blk(2, 1), blk(3, 1, 1), blk(3, 0, 1)];
  const q = remaining(w, { b: 0, i: 0, warm: true });
  w[0].warm[0].done = true;
  assert.deepEqual(nextActive(w, q[0].ref).next, q[1].ref);
});

const step = (key: string, rest: number): WatchStep => ({
  key, rest, prep: 5, label: '', name: '', value: '', goal: null,
  row: { exercise_id: 'e', set_index: 0, kind: 'normal', weight_kg: 70, reps: 8, duration_s: null },
});
const state = (): WatchState => ({ workoutId: 'w', queue: [step('a', 90), step('b', 0)], rest: null, rev: 1, applied: [] });
const ev = (key: string, at: number, workoutId = 'w'): WatchEvent => ({ id: `ev-${key}`, workoutId, key, at, row: step(key, 0).row });

test('a saved watch set leaves the queue and its rest counts from the tap', () => {
  const s = applyEvent(state(), ev('a', 1000), 5000);
  assert.deepEqual(s.queue.map((q) => q.key), ['b']);
  assert.deepEqual(s.rest, { endsAt: 91000, total: 90 });
  assert.deepEqual(s.applied, ['ev-a']);
  assert.equal(applyEvent(s, ev('b', 95000), 95000).rest, null);
});

test('saving the same event twice changes nothing more; another workout only confirms it', () => {
  const s = applyEvent(state(), ev('a', 1000), 5000);
  assert.deepEqual(applyEvent(s, ev('a', 1000), 6000), s);
  const o = applyEvent(state(), ev('a', 1000, 'old'), 5000);
  assert.equal(o.queue.length, 2);
  assert.deepEqual(o.applied, ['ev-a']);
});

test('a rest that ended before the event arrived does not start', () => {
  assert.equal(restFrom(0, 90, 90000), null);
  assert.equal(restFrom(0, 0, 0), null);
});

test('set names are stable', () => {
  assert.equal(stepKey('item1', { b: 3, i: 0, warm: true }), 'item1|w|0');
});
