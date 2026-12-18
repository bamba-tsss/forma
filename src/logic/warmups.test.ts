import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWarmup } from './warmups.ts';

test('kg and lb warm-ups', () => {
  assert.deepEqual(parseWarmup('40 kg x 8'), { weight_kg: 40, reps: 8, duration_s: null, text: '40 kg x 8' });
  const lb = parseWarmup('90 lb x 12');
  assert.equal(lb.weight_kg, 40.82);
  assert.equal(lb.reps, 12);
  assert.equal(parseWarmup('20kg × 10').weight_kg, 20);
});

test('timed warm-ups use seconds', () => {
  assert.equal(parseWarmup('45 s').duration_s, 45);
  assert.equal(parseWarmup('5 min').duration_s, 300);
});

test('bodyweight and unknown text', () => {
  assert.deepEqual(parseWarmup('x 10'), { weight_kg: null, reps: 10, duration_s: null, text: 'x 10' });
  assert.equal(parseWarmup('leve').reps, null);
});
