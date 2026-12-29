import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mealHints, mealText } from './mealInput.ts';
import type { PantryItem } from './types.ts';

const home = ['Pão integral multigrãos', 'Pão sueco com sementes e quinoa', 'Ovos caipira', 'Mussarela de búfala', 'Leite fresco 1,5%', 'Peito de peru fatiado', 'Banana', 'Peito de frango']
  .map((name, i): PantryItem => ({
    id: String(i), name, receipt_text: name, amount: '', kcal_100: 1, protein_100: 1, carbs_100: 1, fat_100: 1,
    left_pct: 100, bought_on: '2026-12-10', created_at: '', updated_at: '',
  }));
const names = (t: string) => mealHints(t, home).map((h) => h.item.name);
const first = (t: string) => mealHints(t, home)[0]?.text;

test('one word finds every product it could mean, more words narrow it down', () => {
  assert.deepEqual(names('pão'), ['Pão integral multigrãos', 'Pão sueco com sementes e quinoa']);
  assert.deepEqual(names('2 ovos, pao sue'), ['Pão sueco com sementes e quinoa']);
  assert.deepEqual(names('pão de grãos'), ['Pão integral multigrãos']);
});

test('accents, plurals and spelling do not matter', () => {
  assert.deepEqual(names('2 pães'), names('pão'));
  assert.deepEqual(names('ovo'), ['Ovos caipira']);
  for (const w of ['muzarela', 'muçarela', 'mussarela']) assert.deepEqual(names(w), ['Mussarela de búfala']);
});

test('amounts, short bits and unknown food suggest nothing', () => {
  for (const t of ['', 'pã', '2 fatias', 'meio copo de', 'pizza', 'ovos, ', 'bananas']) assert.deepEqual(names(t), [], t);
});

test('only the food being typed is replaced, and the amount stays', () => {
  assert.equal(first('2 ovos, 2 fatias de pão'), '2 ovos, 2 fatias de pão integral multigrãos, ');
  assert.equal(first('café com leite'), 'café com leite fresco 1,5%, ');
  assert.equal(first('pão 2 fatias'), 'pão integral multigrãos 2 fatias, ');
});

test('after a pick there is nothing left to suggest', () => {
  for (const i of home) {
    const done = mealHints(i.name.split(' ').slice(0, 3).join(' '), [i])[0]?.text ?? `${i.name}, `;
    assert.deepEqual(names(done), []);
    assert.deepEqual(mealHints(mealText(done), [i]), []);
  }
});

test('the trailing comma is not saved', () => {
  assert.equal(mealText('3 ovos caipira, '), '3 ovos caipira');
  assert.equal(mealText(' , '), '');
});
