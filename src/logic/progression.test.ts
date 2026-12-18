/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockStatus, estimateMinutes, nextRoutineId, suggest } from './progression.ts';
import type { Block, Exercise, ExerciseHistory, RoutineItem, SetRow } from './types.ts';
import { fromDisplay, roundToStep, toDisplay } from './units.ts';

const block: Block = { id: 'b', name: 'Block 2', start_date: '2026-11-30', weeks: 4, deload_weeks: [1], updated_at: '' };

const bench: Exercise = { id: 'bench', name: 'Bench Press (Barbell)', library_id: null, unit: 'kg', step_kg: 2.5, tags: [], cues: [], updated_at: '' };
const legPress: Exercise = { id: 'lp', name: 'Leg Press', library_id: null, unit: 'lb', step_kg: 4.536, tags: ['knee'], cues: [], updated_at: '' };
const pullUp: Exercise = { id: 'pu', name: 'Pull Up', library_id: null, unit: 'kg', step_kg: 0, tags: [], cues: [], updated_at: '' };

const item = (o: Partial<RoutineItem>): RoutineItem => ({
  id: 'i', routine_id: 'r', exercise_id: 'x', position: 0, sets: 4, rep_min: 5, rep_max: 7, duration_s: null,
  rest_s: 120, weight_kg: 65, warmups: [], superset: null, note: '', updated_at: '2026-11-29T12:00:00', ...o,
});
const sets = (w: number | null, reps: number[]): SetRow[] =>
  reps.map((r, i) => ({ id: `s${i}`, workout_id: 'w', exercise_id: 'x', set_index: i, kind: 'normal', weight_kg: w, reps: r, duration_s: null, rpe: null, updated_at: '' }));
const hist = (date: string, w: number | null, reps: number[], knee: number | null = null): ExerciseHistory =>
  ({ workout_id: 'w', date, sets: sets(w, reps), knee, back: null });

test('block cycles count finished rotations, not calendar weeks', () => {
  // Block 2: 4 routines, cycle 1 is the deload. Nothing done yet → deload.
  assert.deepEqual(blockStatus(block, 4, 0), { cycle: 1, done: 0, perCycle: 4, inCycle: 0, deload: true, over: false, left: 16 });
  // 3 of 4 deload sessions done: the 4th is still deload
  assert.equal(blockStatus(block, 4, 3).deload, true);
  // 4 done (30 Nov–4 Dec): the next session starts cycle 2, a build cycle, even on 5 Dec
  const s = blockStatus(block, 4, 4);
  assert.equal(s.cycle, 2);
  assert.equal(s.inCycle, 0);
  assert.equal(s.deload, false);
  // last cycle, then over
  assert.equal(blockStatus(block, 4, 12).cycle, 4);
  assert.equal(blockStatus(block, 4, 15).over, false);
  const end = blockStatus(block, 4, 16);
  assert.equal(end.over, true);
  assert.equal(end.left, 0);
  assert.equal(end.deload, false);
  // a week-4 deload (normal blocks)
  assert.equal(blockStatus({ weeks: 4, deload_weeks: [4] }, 4, 13).deload, true);
});

test('all sets at the top → add the smallest jump', () => {
  const s = suggest(item({}), bench, [hist('2026-12-11T11:00', 65, [7, 7, 7, 7])], { deload: false, lastWasDeload: false });
  assert.equal(s.sets.length, 4);
  assert.equal(s.sets[0].weight_kg, 67.5);
  assert.equal(s.sets[0].reps, 5);
});

test('not all at the top → same weight, +1 rep per set, capped', () => {
  const s = suggest(item({}), bench, [hist('2026-12-11T11:00', 65, [7, 6, 6, 5])], { deload: false, lastWasDeload: false });
  assert.deepEqual(s.sets.map((x) => x.reps), [7, 7, 7, 6]);
  assert.equal(s.sets[0].weight_kg, 65);
});

test('after a deload with only 2 sets → same weight, all sets', () => {
  const s = suggest(item({}), bench, [hist('2026-12-04T11:38', 65, [7, 7])], { deload: false, lastWasDeload: true });
  assert.equal(s.sets.length, 4);
  assert.equal(s.sets[0].weight_kg, 65);
});

test('deload week → half the sets, same weight', () => {
  const s = suggest(item({}), bench, [hist('2026-11-28T11:00', 60, [7, 7, 7, 7])], { deload: true, lastWasDeload: false });
  assert.equal(s.sets.length, 2);
});

test('knee 4/10 → −20% rounded to the machine (130 lb → 100 lb)', () => {
  const it = item({ sets: 3, rep_min: 10, rep_max: 12, weight_kg: fromDisplay(130, 'lb') });
  const s = suggest(it, legPress, [hist('2026-12-08T16:00', fromDisplay(130, 'lb'), [10, 10, 10], 4)], { deload: false, lastWasDeload: false });
  assert.equal(toDisplay(s.sets[0].weight_kg, 'lb'), 100);
  assert.match(s.reason, /Joelho estava 4\/10/);
});

test('new prescription after last session wins', () => {
  const it = item({ weight_kg: 70, updated_at: '2026-12-05T10:00:00' });
  const s = suggest(it, bench, [hist('2026-12-04T11:38', 65, [7, 7])], { deload: false, lastWasDeload: false });
  assert.equal(s.sets[0].weight_kg, 70);
});

test('bodyweight exercise progresses reps', () => {
  const it = item({ rep_min: 3, rep_max: 5, weight_kg: null });
  const s = suggest(it, pullUp, [hist('2026-12-11T11:00', 0, [4, 3, 3, 3])], { deload: false, lastWasDeload: false });
  assert.deepEqual(s.sets.map((x) => x.reps), [5, 4, 4, 4]);
  assert.equal(s.sets[0].weight_kg, null);
});

test('rotation wraps around', () => {
  assert.equal(nextRoutineId(['a', 'b', 'c', 'd'], 'd'), 'a');
  assert.equal(nextRoutineId(['a', 'b', 'c', 'd'], 'b'), 'c');
  assert.equal(nextRoutineId(['a', 'b'], null), 'a');
});

test('rounding and units', () => {
  assert.equal(roundToStep(66.3, 'kg', 2.5), 67.5);
  assert.equal(toDisplay(34.02, 'lb'), 75);
  assert.ok(estimateMinutes([item({})], false) > 0);
});
