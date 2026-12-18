import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayPlan, favourites, foodNote, readGoals, totals, verdict, weekLine, weekSummary, type Day } from './food.ts';

const meal = (kcal: number | null, protein_g: number | null, text = 'x') => ({ text, kcal, protein_g, carbs_g: 0, fat_g: 0 });
const target = { kcal: 2300, protein: 170 };

test('totals add up and count meals without an estimate', () => {
  const t = totals([meal(500, 40), meal(null, null), meal(300, 25)]);
  assert.equal(t.kcal, 800);
  assert.equal(t.protein, 65);
  assert.equal(t.unknown, 1);
});

test('verdict: nothing logged / only unestimated', () => {
  assert.equal(verdict(totals([]), target, 12).tone, 'none');
  assert.equal(verdict(totals([meal(null, null)]), target, 12).tone, 'none');
});

test('verdict: over calories is bad', () => {
  assert.equal(verdict(totals([meal(2600, 180)]), target, 22).tone, 'bad');
});

test('verdict: protein done is good', () => {
  const v = verdict(totals([meal(2000, 165)]), target, 20);
  assert.equal(v.tone, 'good');
  assert.match(v.text, /Proteína batida/);
});

test('verdict: end of day short on protein warns', () => {
  const v = verdict(totals([meal(2000, 120)]), target, 22);
  assert.equal(v.tone, 'warn');
  assert.match(v.text, /50 g abaixo/);
});

test('verdict: midday on pace is fine, far behind warns', () => {
  assert.equal(verdict(totals([meal(900, 70)]), target, 14).tone, 'good');
  assert.equal(verdict(totals([meal(900, 20)]), target, 17).tone, 'warn');
});

test('favourites: repeated meals with an estimate, most frequent first', () => {
  const list = [meal(400, 40, 'Protein porridge'), meal(400, 40, 'protein porridge'), meal(150, 25, 'Whey'), meal(150, 25, 'Whey'), meal(150, 25, 'Whey'), meal(700, 30, 'Pizza'), meal(null, null, 'Eggs'), meal(null, null, 'Eggs')];
  assert.deepEqual(favourites(list).map((m) => m.text), ['Whey', 'Protein porridge']);
});

// ---- the week is the unit; training days (17 Dec) ----

const goals = { rest: 2300, train: 2500, protein: 170 };
const day = (date: string, kcal: number, protein: number): Day => ({ date, kcal, protein });

test('settings saved before 17 Dec ({ kcal, protein }) become the rest-day target, training day +200', () => {
  assert.deepEqual(readGoals(null), goals);
  assert.deepEqual(readGoals('{"kcal":2350,"protein":170}'), { rest: 2350, train: 2550, protein: 170 });
  assert.deepEqual(readGoals('{"rest":2300,"train":2600,"protein":175}'), { rest: 2300, train: 2600, protein: 175 });
});

test('a day with a workout is a training day (2,500), a day without one is a rest day (2,300)', () => {
  const t = dayPlan(goals, [], '2026-12-17', ['2026-12-17']);
  assert.deepEqual(t.target, { kcal: 2500, protein: 170 });
  assert.equal(t.label, 'Dia de treino · 2.500 kcal');
  const r = dayPlan(goals, [], '2026-12-17', ['2026-12-16']);
  assert.deepEqual(r.target, { kcal: 2300, protein: 170 });
  assert.equal(r.label, 'Descanso · 2.300 kcal');
  assert.match(foodNote(t, weekSummary(goals, [], '2026-12-17', ['2026-12-17']), '2026-12-17'), /training day.*2500 kcal, 170 g protein/);
});

test('real case: 11 Dec was 4,090 kcal → pay back 200 on training days until 14 Dec, never below 2,300', () => {
  const days = [day('2026-12-10', 2170, 165), day('2026-12-11', 4090, 242)];
  const t = dayPlan(goals, days, '2026-12-12', ['2026-12-12']);
  assert.deepEqual(t.target, { kcal: 2300, protein: 170 });
  assert.equal(t.until, '2026-12-14');
  assert.equal(t.why, 'Meta de hoje: 2.300 kcal. Ontem ficou +1.790; compensando 200 nos dias de treino até segunda, proteína igual.');
  assert.equal(t.label, 'Dia de treino · 2.300 kcal');
  // a rest day is already at the floor: nothing taken off, no message
  const r = dayPlan(goals, days, '2026-12-13');
  assert.deepEqual(r.target, { kcal: 2300, protein: 170 });
  assert.equal(r.cut, 0);
  assert.equal(r.why, null);
  assert.match(dayPlan(goals, days, '2026-12-14', ['2026-12-14']).why!, /Sexta ficou \+1\.790; compensando 200 nos dias de treino até hoje/);
  assert.equal(dayPlan(goals, days, '2026-12-15', ['2026-12-15']).target.kcal, 2500);
});

test('a big day is measured against its own target: 2,950 on a training day is not big, on a rest day it is', () => {
  assert.equal(dayPlan(goals, [day('2026-12-05', 2950, 180)], '2026-12-06', ['2026-12-05', '2026-12-06']).target.kcal, 2500);
  assert.equal(dayPlan(goals, [day('2026-12-05', 2950, 180)], '2026-12-06', ['2026-12-06']).target.kcal, 2300);
  // +500 to +899: two days; +900: three
  assert.equal(dayPlan(goals, [day('2026-12-05', 2800, 180)], '2026-12-08', ['2026-12-08']).target.kcal, 2500);
  assert.equal(dayPlan(goals, [day('2026-12-05', 3200, 180)], '2026-12-08', ['2026-12-08']).target.kcal, 2300);
  assert.equal(dayPlan(goals, [day('2026-12-05', 3200, 180)], '2026-12-09', ['2026-12-09']).target.kcal, 2500);
  assert.equal(dayPlan(goals, [day('2026-12-05', 2700, 180)], '2026-12-06', ['2026-12-06']).target.kcal, 2500);
});

test('never below 2,300 kcal, even with a lower setting; two big days do not stack', () => {
  assert.equal(dayPlan({ rest: 2200, train: 2400, protein: 170 }, [day('2026-12-11', 4090, 200)], '2026-12-12', ['2026-12-12']).target.kcal, 2300);
  assert.equal(dayPlan({ rest: 2200, train: 2400, protein: 170 }, [day('2026-12-11', 4090, 200)], '2026-12-12').target.kcal, 2200);
  const two = dayPlan(goals, [day('2026-12-10', 3300, 180), day('2026-12-11', 4090, 242)], '2026-12-12', ['2026-12-12']);
  assert.equal(two.target.kcal, 2300);
  assert.equal(two.from?.date, '2026-12-11');
});

test('a day under by 500+ gives no bonus', () => {
  assert.deepEqual(dayPlan(goals, [day('2026-12-11', 1700, 175)], '2026-12-12').target, { kcal: 2300, protein: 170 });
});

test('low protein adds 20–30 g the next day, not the whole gap; a half-logged day does not count', () => {
  const p = dayPlan(goals, [day('2026-12-11', 2300, 120)], '2026-12-12');
  assert.equal(p.target.protein, 195); // gap 50 → +25
  assert.equal(p.why, 'Proteína de hoje: 195 g. Ontem ficou em 120 g.');
  assert.equal(dayPlan(goals, [day('2026-12-11', 2300, 60)], '2026-12-12').target.protein, 200); // capped at +30
  assert.equal(dayPlan(goals, [day('2026-12-11', 2300, 145)], '2026-12-12').target.protein, 170);
  assert.equal(dayPlan(goals, [day('2026-12-11', 600, 30)], '2026-12-12').target.protein, 170); // only breakfast logged
  assert.equal(dayPlan(goals, [day('2026-12-10', 2300, 90), day('2026-12-11', 2300, 150)], '2026-12-12').target.protein, 190);
  assert.equal(dayPlan(goals, [day('2026-12-10', 2300, 90), day('2026-12-11', 2300, 180)], '2026-12-12').target.protein, 170);
});

test('week: Monday to the date against 7 rest days + the extra of each training day so far', () => {
  const days = [day('2026-12-06', 3000, 150), day('2026-12-07', 2400, 170), day('2026-12-09', 3250, 180), day('2026-12-10', 2170, 165), day('2026-12-11', 4090, 242), day('2026-12-12', 900, 70)];
  const train = ['2026-12-06', '2026-12-07', '2026-12-09', '2026-12-11', '2026-12-14'];
  const w = weekSummary(goals, days, '2026-12-12', train); // a Saturday
  assert.equal(w.monday, '2026-12-07');
  assert.equal(w.sunday, '2026-12-13');
  assert.equal(w.kcal, 2400 + 3250 + 2170 + 4090 + 900);
  assert.equal(w.trainDays, 3);
  assert.equal(w.budget, 2300 * 7 + 200 * 3);
  assert.equal(w.proteinAvg, Math.round((150 + 170 + 180 + 165 + 242) / 5));
  assert.equal(weekLine(w), 'Semana: 12.810 / 16.700 kcal · proteína média (5 dias): 181 g');
  assert.match(foodNote(dayPlan(goals, days, '2026-12-12', train), w, '2026-12-12'), /rest day.*2300 kcal, 170 g protein/);
});
