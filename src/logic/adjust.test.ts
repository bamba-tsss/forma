/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderLines, resolve, type AdjustContext, type Decision } from './adjust.ts';
import { suggest } from './progression.ts';
import type { Exercise, ExerciseHistory, RoutineItem, SetRow } from './types.ts';

const ex = (o: Partial<Exercise>): Exercise => ({ id: 'x', name: 'X', library_id: null, unit: 'kg', step_kg: 2.5, tags: [], cues: [], updated_at: '', ...o });
const item = (o: Partial<RoutineItem>): RoutineItem => ({
  id: 'i', routine_id: 'r', exercise_id: 'x', position: 0, sets: 3, rep_min: 8, rep_max: 10, duration_s: null,
  rest_s: 90, weight_kg: 20, warmups: [], superset: null, note: '', updated_at: '2026-11-29T12:00:00', ...o,
});
const sets = (w: number | null, reps: number[]): SetRow[] =>
  reps.map((r, i) => ({ id: `s${i}`, workout_id: 'w', exercise_id: 'x', set_index: i, kind: 'normal', weight_kg: w, reps: r, duration_s: null, rpe: null, updated_at: '' }));
const hist = (w: number | null, reps: number[], o: Partial<ExerciseHistory> = {}): ExerciseHistory =>
  ({ workout_id: 'w', date: '2026-12-11T10:00:00', sets: sets(w, reps), knee: null, back: null, ...o });

/** The workout just ended: what the rule would do, what the coach decided, what the next session shows. */
function run(e: Exercise, it: RoutineItem, today: ExerciseHistory, d: Omit<Decision, 'exercise_id'>, nextDeload = false) {
  const opts = { deload: nextDeload, lastWasDeload: false };
  const rule = suggest(it, e, [today], opts);
  const ctx: AdjustContext = { item: it, ex: e, today, rule, nextDeload };
  const outcomes = resolve({ exercise_id: 'x', ...d }, ctx);
  const applied = outcomes.find((o) => o.kind === 'applied');
  const next = suggest(it, e, [today], { ...opts, override: applied?.kind === 'applied' ? { weight_kg: applied.to_kg, at: '2026-12-11T11:05:00', why: applied.why } : null });
  return { rule, outcomes, next, lines: renderLines(outcomes, { x: e }) };
}

test('Face Pull: the coach lowers 22.5 → 20 kg and the next session opens with 20 kg', () => {
  const e = ex({ name: 'Face Pull' });
  const r = run(e, item({ rep_min: 12, rep_max: 15 }), hist(22.5, [12, 11, 10]), { action: 'set', weight_kg: 20, why: 'Os cotovelos caíram nas últimas reps' });
  assert.equal(r.rule.sets[0].weight_kg, 22.5); // the rule alone would have kept it
  assert.deepEqual(r.lines, ['- **Já ajustei:** Face Pull 22,5 kg → 20 kg na próxima. Os cotovelos caíram nas últimas reps.']);
  assert.deepEqual(r.next.sets.map((s) => [s.weight_kg, s.reps]), [[20, 15], [20, 15], [20, 15]]);
  assert.match(r.next.reason, /^Ajustado pelo coach: 22,5 kg → 20 kg\./);
});

test('Lateral Raise: asked for 10 kg, one step is 9 kg → 9 kg is what the rule does, and the rest is logged', () => {
  const e = ex({ name: 'Lateral Raise (Dumbbell)', step_kg: 1 });
  const r = run(e, item({ rep_min: 12, rep_max: 15 }), hist(8, [15, 15, 15]), { action: 'set', weight_kg: 10, why: 'Sobrou muito' });
  assert.equal(r.next.sets[0].weight_kg, 9);
  assert.deepEqual(r.lines, [
    '- **Sobe sozinho:** Lateral Raise (Dumbbell) 8 kg → 9 kg na próxima.',
    '- **Anotei para o coach no computador:** Lateral Raise (Dumbbell): O coach do app queria 10 kg; o app só deixou 9 kg. Sobrou muito.',
  ]);
});

test('Shoulder Press: all sets at the top, but the coach holds it at 20 kg (arched lower back)', () => {
  const e = ex({ name: 'Shoulder Press (Dumbbell)', step_kg: 2 });
  const r = run(e, item({}), hist(20, [10, 10, 10]), { action: 'set', weight_kg: 20, why: 'Lombar arqueou nas últimas reps' });
  assert.equal(r.rule.sets[0].weight_kg, 22);
  assert.deepEqual(r.lines, ['- **Já ajustei:** Shoulder Press (Dumbbell) fica em 20 kg na próxima. Lombar arqueou nas últimas reps.']);
  assert.deepEqual(r.next.sets.map((s) => [s.weight_kg, s.reps]), [[20, 10], [20, 10], [20, 10]]);
  assert.match(r.next.reason, /mantido em 20 kg/);
});

test('Low Cable Fly: a change of sets is logged, not applied; the weight follows the rule', () => {
  const e = ex({ name: 'Low Cable Fly' });
  const r = run(e, item({ rep_min: 12, rep_max: 15 }), hist(10, [12, 10]), { action: 'flag', weight_kg: null, why: '3 séries com 7,5 kg em vez de 2 com 10 kg' });
  assert.equal(r.next.sets[0].weight_kg, 10);
  assert.deepEqual(r.lines, ['- **Anotei para o coach no computador:** Low Cable Fly: 3 séries com 7,5 kg em vez de 2 com 10 kg.']);
});

test('auto: a rise by the rule is announced as automatic, a same-weight day says nothing', () => {
  const e = ex({ name: 'Bench Press (Barbell)' });
  assert.deepEqual(run(e, item({ rep_min: 5, rep_max: 7 }), hist(65, [7, 7, 7]), { action: 'auto', weight_kg: null, why: '' }).lines,
    ['- **Sobe sozinho:** Bench Press (Barbell) 65 kg → 67,5 kg na próxima.']);
  assert.deepEqual(run(e, item({ rep_min: 5, rep_max: 7 }), hist(65, [7, 6, 6]), { action: 'auto', weight_kg: null, why: '' }).lines, []);
});

test('guard rails: never up after knee/back 4+ or into a deload; lb machines move one 5 lb step', () => {
  const knee = ex({ name: 'Dumbbell Step Up', step_kg: 2, tags: ['knee'] });
  const k = run(knee, item({}), hist(10, [10, 10, 10], { knee: 5 }), { action: 'set', weight_kg: 12, why: 'Se o joelho estiver normal' });
  assert.equal(k.outcomes.some((o) => o.kind === 'applied'), false);
  assert.equal(k.next.sets[0].weight_kg, 8); // the knee rule: −20%
  assert.equal(k.outcomes.filter((o) => o.kind === 'flag').length, 1);

  const hinge = ex({ name: 'Trap Bar Deadlift', tags: ['hinge'] });
  const h = run(hinge, item({ rep_min: 5, rep_max: 8 }), hist(80, [8, 8, 8], { back: 4 }), { action: 'set', weight_kg: 85, why: '' });
  assert.equal(h.next.sets[0].weight_kg, 80);
  // back fine: one step up is what the rule does anyway; 85 is two steps
  const ok = run(hinge, item({ rep_min: 5, rep_max: 8 }), hist(80, [8, 8, 8], { back: 1 }), { action: 'set', weight_kg: 85, why: '' });
  assert.equal(ok.next.sets[0].weight_kg, 82.5);

  const d = run(ex({}), item({}), hist(20, [10, 10, 10]), { action: 'set', weight_kg: 22.5, why: '' }, true);
  assert.equal(d.next.sets[0].weight_kg, 20);

  const lb = ex({ name: 'Leg Press', unit: 'lb', step_kg: 4.536 });
  const l = run(lb, item({}), hist(90.72, [8, 8, 7]), { action: 'set', weight_kg: 120, why: '' });
  assert.equal(l.next.sets[0].weight_kg, 95.25); // 200 lb → 210 lb
  assert.match(l.lines[0], /Leg Press 200 lb → 210 lb/);
});

test('the override ends once the exercise is done again, or when the routine is edited after it', () => {
  const e = ex({});
  const ov = { weight_kg: 17.5, at: '2026-12-11T11:05:00', why: '' };
  const later = hist(17.5, [10, 10, 10], { date: '2026-12-15T10:00:00' });
  assert.equal(suggest(item({}), e, [later, hist(20, [8, 8, 8])], { deload: false, lastWasDeload: false, override: ov }).sets[0].weight_kg, 20);
  const edited = item({ weight_kg: 25, updated_at: '2026-12-13T09:00:00' });
  assert.equal(suggest(edited, e, [hist(20, [8, 8, 8])], { deload: false, lastWasDeload: false, override: ov }).sets[0].weight_kg, 25);
});

test('the coach function runs the same logic files as the app', () => {
  for (const f of ['types.ts', 'units.ts', 'progression.ts', 'adjust.ts', 'pantry.ts']) {
    assert.equal(readFileSync(`supabase/functions/coach/logic/${f}`, 'utf8'), readFileSync(`src/logic/${f}`, 'utf8'), `${f}: run sh scripts/sync_logic.sh`);
  }
});
