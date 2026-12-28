import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyUse, inStock, level, notYetSaved, pantryNote } from './pantry.ts';
import type { PantryItem } from './types.ts';

const item = (o: Partial<PantryItem> = {}): PantryItem => ({
  id: 'a', name: 'Skyr natural', receipt_text: 'Skyr Natur', amount: '2 × 500 g', kcal_100: 62, protein_100: 11, carbs_100: 4, fat_100: 0.2,
  left_pct: 100, bought_on: '2026-12-10', created_at: '2026-12-10T17:00:00', updated_at: '2026-12-10T17:00:00', ...o,
});

test('in stock: not finished, not deleted, bought by that day, not months old', () => {
  const list = [item(), item({ id: 'b', left_pct: 0 }), item({ id: 'c', deleted: 1 }), item({ id: 'd', bought_on: '2026-12-13' }), item({ id: 'e', bought_on: '2026-08-01' })];
  assert.deepEqual(inStock(list, '2026-12-12').map((i) => i.id), ['a']);
});

test('levels', () => {
  assert.deepEqual([100, 60, 20, 3, 0].map((p) => level(p).label), ['Cheio', 'Metade', 'Pouco', 'Pouco', 'Acabou']);
});

test('the note carries the values, and ids only when asked', () => {
  assert.match(pantryNote([item()], '2026-12-12'), /- Skyr natural \(bought 2 × 500 g\) \| ~100% left \| bought 2026-12-10 \| per 100 g\/ml: 62 kcal, 11 P/);
  assert.match(pantryNote([item()], '2026-12-12', true), /- a \| Skyr/);
  assert.equal(pantryNote([], '2026-12-12'), '');
});

test('a meal only lowers levels, of known items, never below 0', () => {
  const list = [item({ left_pct: 50 }), item({ id: 'b' })];
  assert.deepEqual(applyUse(list, [{ id: 'a', left_pct: 80 }, { id: 'b', left_pct: -5 }, { id: 'zzz', left_pct: 10 }]), [{ id: 'b', left_pct: 0 }]);
});

test('the same receipt twice adds nothing; the same product on another day does', () => {
  const read = [{ receipt_text: 'SKYR  natur' }, { receipt_text: 'Broccoli' }];
  assert.deepEqual(notYetSaved(read, '2026-12-10', [item()]), [{ receipt_text: 'Broccoli' }]);
  assert.equal(notYetSaved(read, '2026-12-17', [item()]).length, 2);
});
