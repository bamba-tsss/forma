import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diffRoutine, diffSummary, dueWeek, weekSunday } from './blocks.ts';
import type { ProposedItem, RoutineItem } from './types';

const item = (id: string, exercise_id: string, over: Partial<RoutineItem> = {}): RoutineItem => ({
  id, routine_id: 'r1', exercise_id, position: 0, sets: 3, rep_min: 8, rep_max: 12, duration_s: null, rest_s: 90,
  weight_kg: 50, warmups: [], superset: null, note: '', updated_at: '2026-11-30T10:00:00', ...over,
});
const prop = (exercise_id: string | null, over: Partial<ProposedItem> = {}): ProposedItem => ({
  exercise_id, name: exercise_id ?? 'New One', sets: 3, rep_min: 8, rep_max: 12, duration_s: null, rest_s: 90,
  weight_kg: 55, superset: null, note: '', warmups: [], change: 'same', why: '', ...over,
});

test('unchanged exercise is kept even if the weight differs (pre-fill tracks it)', () => {
  const d = diffRoutine([item('a', 'rdl')], [prop('rdl')]);
  assert.equal(d.keep.length, 1);
  assert.equal(d.update.length, 0);
});

test('changed prescription becomes an update', () => {
  const d = diffRoutine([item('a', 'rdl')], [prop('rdl', { sets: 4 })]);
  assert.equal(d.update.length, 1);
  assert.equal(d.update[0].next.sets, 4);
});

test('"changed" from the coach always updates (e.g. a weight reset)', () => {
  const d = diffRoutine([item('a', 'rdl')], [prop('rdl', { change: 'changed', weight_kg: 60 })]);
  assert.equal(d.update.length, 1);
});

test('new and removed exercises, positions follow the proposal', () => {
  const d = diffRoutine([item('a', 'rdl'), item('b', 'curl')], [prop(null, { change: 'new' }), prop('rdl')]);
  assert.deepEqual(d.add.map((x) => x.position), [0]);
  assert.deepEqual(d.keep.map((x) => x.position), [1]);
  assert.deepEqual(d.remove.map((x) => x.id), ['b']);
  assert.equal(diffSummary(d), '1 novo · 1 removido');
});

test('week sunday and due weekly check', () => {
  assert.equal(weekSunday('2026-12-04'), '2026-12-06'); // Friday
  assert.equal(weekSunday('2026-12-06'), '2026-12-06'); // Sunday
  assert.equal(dueWeek('2026-12-06T15:00:00'), null);
  assert.equal(dueWeek('2026-12-06T18:00:00'), '2026-12-06');
  assert.equal(dueWeek('2026-12-08T09:00:00'), '2026-12-06'); // Tuesday catches up
  assert.equal(dueWeek('2026-12-09T09:00:00'), null);
});
