import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyUse, inStock, knownLabel, labelUrl, level, notYetSaved, pantryNote, plausibleLabel } from './pantry.ts';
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

test('a product looked up before is reused, only from the same shop', () => {
  const url = 'https://example.org/skyr';
  const old = item({ id: 'old', receipt_text: 'Skyr Natur 1,29 x 2', shop: 'Markt', source: url });
  assert.equal(knownLabel(item({ receipt_text: 'SKYR Natur', shop: 'markt' }), [old])?.id, 'old');
  assert.equal(knownLabel(item({ shop: 'Other' }), [old]), null);
  assert.equal(knownLabel(item({ shop: 'Markt' }), [{ ...old, source: 'none' }]), null);
  assert.equal(knownLabel(item({ receipt_text: 'Milch 3,5%', shop: 'Markt' }), [{ ...old, receipt_text: 'Milch 1,5%' }]), null);
});

test('only a web page counts as a label', () => {
  assert.deepEqual([null, 'none', 'fresh', 'https://a.b/c'].map((source) => labelUrl(item({ source }))), [null, null, null, 'https://a.b/c']);
});

test('label numbers must add up', () => {
  const v = (kcal_100: number | null, protein_100: number, carbs_100: number, fat_100: number) => plausibleLabel({ kcal_100, protein_100, carbs_100, fat_100 });
  assert.equal(v(286, 11, 20, 16), true); // bread, with fibre
  assert.equal(v(62, 11, 4, 0.2), true);
  assert.equal(v(0, 0, 0, 0), true); // water
  assert.equal(v(1197, 11, 20, 16), false); // kJ read as kcal
  assert.equal(v(182, 18, 37, 7), false); // per portion mixed with per 100 g
  assert.equal(v(null, 11, 4, 0.2), false);
});
