import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backTrend, stiffnessLabel } from './back.ts';
import type { BackCheck } from './types';

const bc = (date: string, pain: number | null, stiffness_min: number | null = 15, night_pain = false): BackCheck =>
  ({ id: date, date, pain, stiffness_min, night_pain, note: '', updated_at: date });

test('no checks', () => {
  assert.equal(backTrend([], '2026-12-05').tone, 'none');
});

test('steady week is good', () => {
  const r = backTrend([bc('2026-12-05', 3), bc('2026-12-04', 3), bc('2026-11-27', 3)], '2026-12-05');
  assert.equal(r.tone, 'good');
  assert.equal(r.days, 2);
  assert.equal(r.pain, 3);
});

test('two nights of pain is a red flag', () => {
  const r = backTrend([bc('2026-12-05', 2, 15, true), bc('2026-12-03', 2, 15, true)], '2026-12-05');
  assert.equal(r.tone, 'bad');
  assert.match(r.text, /médico/);
});

test('worse week over week', () => {
  const r = backTrend([bc('2026-12-05', 5), bc('2026-11-27', 3)], '2026-12-05');
  assert.equal(r.tone, 'bad');
});

test('long stiffness is a warning', () => {
  assert.equal(backTrend([bc('2026-12-05', 2, 60)], '2026-12-05').tone, 'warn');
});

test('older than 14 days is ignored, future dates too', () => {
  const r = backTrend([bc('2026-11-01', 9), bc('2026-12-09', 9), bc('2026-12-05', 2)], '2026-12-05');
  assert.equal(r.days, 1);
  assert.equal(r.prevPain, null);
});

test('stiffness labels', () => {
  assert.equal(stiffnessLabel(120), '> 1 h');
  assert.equal(stiffnessLabel(null), '—');
});
