import { test } from 'node:test';
import assert from 'node:assert/strict';
import { continueView, doneView, setsText, startView, widgetRows, type WidgetItem } from './widget.ts';

const item = (id: string, name: string, n: number, weight_kg: number | null, reps: number | null, duration_s: number | null = null): WidgetItem => ({
  exercise: { id, name, unit: 'kg' }, sets: Array.from({ length: n }, () => ({ weight_kg, reps, duration_s })),
});
const items = [item('rdl', 'Romanian Deadlift', 3, 72.5, 8), item('plank', 'Plank', 3, null, null, 45), item('bb', 'Back Extension', 2, null, 12)];
const sets = (id: string, n: number, kind = 'normal') => Array.from({ length: n }, () => ({ exercise_id: id, kind }));

test('sets are written like the routine list on Hoje', () => {
  assert.deepEqual(items.map(setsText), ['3 × 8 · 72,5 kg', '3 × 45s', '2 × 12 · PC']);
});

test('an exercise is done when all its working sets are logged; warm-ups do not count', () => {
  const rows = widgetRows(items, [...sets('rdl', 3), ...sets('plank', 2), ...sets('bb', 2, 'warmup')]);
  assert.deepEqual(rows.map((r) => r.done), [true, false, false]);
});

test('start: next routine, its size and a link that starts that routine', () => {
  const v = startView({ id: 'r 1', title: '1 - Lower A - Hinge' }, items, 48, 'ciclo 2/4');
  assert.equal(v.title, 'Lower A');
  assert.deepEqual(v.lines, ['3 exercícios · ~48 min', 'ciclo 2/4']);
  assert.equal(v.uri, 'forma://start?routine=r%201');
});

test('continue: progress and the exercise to do now', () => {
  const v = continueView({ id: 'w1', title: '1 - Lower A - Hinge' }, widgetRows(items, sets('rdl', 3)));
  assert.deepEqual(v.lines, ['1 de 3 feitos', 'Plank · 3 × 45s']);
  assert.equal(v.uri, 'forma://workout/w1');
});

test('done: how long it took and what comes next', () => {
  const v = doneView({ id: 'w1', title: '1 - Lower A - Hinge', started_at: '2026-12-16T18:00:00', ended_at: '2026-12-16T18:52:00' }, 7, '2 - Upper A - Push', items);
  assert.equal(v.kicker, 'Lower A · 52 min');
  assert.deepEqual(v.lines, ['próximo: Upper A']);
  assert.equal(v.slots.length, 7); // the finished workout's, not the next one's
});
