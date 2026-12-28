import { all, kvGet, newId, nowIso, one, query, softDelete, todayIso, upsert } from './db';
import { diffRoutine } from './logic/blocks';
import { blockStatus, nextRoutineId, suggest, type BlockStatus, type Override, type Suggestion } from './logic/progression';
import type { BackCheck, Block, CoachChange, BlockProposal, Exercise, ProposedItem, ExerciseHistory, ExerciseNote, Measurement, Routine, RoutineItem, SetRow, Workout } from './logic/types';
import { getLibrary, type LibraryExercise } from './library';

export async function routines(): Promise<Routine[]> {
  return all<Routine>('routines', 'deleted = 0', [], 'ORDER BY position');
}

export async function routineItems(routineId: string): Promise<RoutineItem[]> {
  return all<RoutineItem>('routine_items', 'deleted = 0 AND routine_id = ?', [routineId], 'ORDER BY position');
}

export async function exercisesById(): Promise<Record<string, Exercise>> {
  const list = await all<Exercise>('exercises', 'deleted = 0');
  return Object.fromEntries(list.map((e) => [e.id, e]));
}

export async function activeBlock(date = todayIso()): Promise<Block | null> {
  const list = await all<Block>('blocks', 'deleted = 0 AND start_date <= ?', [date], 'ORDER BY start_date DESC LIMIT 1');
  return list[0] ?? null;
}

export async function lastFinishedWorkout(): Promise<Workout | null> {
  const list = await all<Workout>('workouts', 'deleted = 0 AND ended_at IS NOT NULL', [], 'ORDER BY started_at DESC LIMIT 1');
  return list[0] ?? null;
}

export async function openWorkout(): Promise<Workout | null> {
  const list = await all<Workout>('workouts', "deleted = 0 AND ended_at IS NULL AND source = 'app'", [], 'ORDER BY started_at DESC LIMIT 1');
  return list[0] ?? null;
}

export async function nextRoutine(): Promise<Routine | null> {
  const rs = await routines();
  // Last finished workout that belongs to a current routine
  const rows = await query<{ routine_id: string }>(
    "SELECT routine_id FROM workouts WHERE deleted = 0 AND ended_at IS NOT NULL AND routine_id IS NOT NULL ORDER BY started_at DESC LIMIT 1",
  );
  const id = nextRoutineId(rs.map((r) => r.id), rows[0]?.routine_id ?? null);
  return rs.find((r) => r.id === id) ?? null;
}

/** Past sessions of one exercise, most recent first (working sets only). */
export async function history(exerciseId: string, limit = 8, excludeWorkoutId?: string): Promise<ExerciseHistory[]> {
  const ws = await query<{ id: string; started_at: string }>(
    `SELECT DISTINCT w.id, w.started_at FROM workouts w JOIN sets s ON s.workout_id = w.id
     WHERE w.deleted = 0 AND s.deleted = 0 AND s.exercise_id = ? AND s.kind = 'normal' AND w.id != ?
     ORDER BY w.started_at DESC LIMIT ?`,
    [exerciseId, excludeWorkoutId ?? '', limit],
  );
  const out: ExerciseHistory[] = [];
  for (const w of ws) {
    const sets = await all<SetRow>('sets', "deleted = 0 AND workout_id = ? AND exercise_id = ? AND kind = 'normal'", [w.id, exerciseId], 'ORDER BY set_index');
    const notes = await all<ExerciseNote>('exercise_notes', 'deleted = 0 AND workout_id = ? AND exercise_id = ?', [w.id, exerciseId]);
    out.push({ workout_id: w.id, date: w.started_at, sets, knee: notes[0]?.knee ?? null, back: notes[0]?.back ?? null });
  }
  return out;
}

export type PlannedExercise = { item: RoutineItem; exercise: Exercise; suggestion: Suggestion };

export type BlockState = { block: Block; status: BlockStatus } | null;

/**
 * The block at a moment and where it stands: sessions finished in it before `at` (local ISO
 * timestamp or date), counted in rotations. `excludeWorkoutId` leaves one session out (the one
 * being viewed).
 */
export async function blockState(at = nowIso(), excludeWorkoutId?: string): Promise<BlockState> {
  const block = await activeBlock(at.slice(0, 10));
  if (!block) return null;
  const [rs, rows] = await Promise.all([
    routines(),
    query<{ n: number }>(
      'SELECT COUNT(*) AS n FROM workouts WHERE deleted = 0 AND ended_at IS NOT NULL AND started_at >= ? AND started_at < ? AND id != ?',
      [block.start_date.slice(0, 10), at, excludeWorkoutId ?? ''],
    ),
  ]);
  return { block, status: blockStatus(block, rs.length, Number(rows[0]?.n ?? 0)) };
}

export type Plan = { items: PlannedExercise[]; deload: boolean; block: Block | null; status: BlockStatus | null };

/** Pre-filled plan for a routine's next session (or the session started at `at`). */
export async function planFor(routineId: string, at = nowIso(), excludeWorkoutId?: string): Promise<Plan> {
  const [items, exs, state, adj] = await Promise.all([routineItems(routineId), exercisesById(), blockState(at, excludeWorkoutId), coachAdjustments()]);
  const deload = state?.status.deload ?? false;
  const wasDeload = new Map<string, boolean>();
  const out: PlannedExercise[] = [];
  for (const item of items) {
    const exercise = exs[item.exercise_id];
    if (!exercise) continue;
    const h = await history(item.exercise_id, 3, excludeWorkoutId);
    let lastWasDeload = false;
    if (h[0] && !deload) {
      if (!wasDeload.has(h[0].workout_id)) wasDeload.set(h[0].workout_id, (await blockState(h[0].date, h[0].workout_id))?.status.deload ?? false);
      lastWasDeload = wasDeload.get(h[0].workout_id)!;
    }
    // An adjustment made after the session being viewed belongs to the next one, not to this plan.
    const a = adj[item.id];
    const override: Override | null = a && a.to_kg != null && a.created_at <= at ? { weight_kg: a.to_kg, at: a.created_at, why: a.text } : null;
    out.push({ item, exercise, suggestion: suggest(item, exercise, h, { deload, lastWasDeload, override }) });
  }
  return { items: out, deload, block: state?.block ?? null, status: state?.status ?? null };
}

/** The coach's latest standing weight adjustment per routine item (post-workout comment, see logic/adjust.ts). */
export async function coachAdjustments(): Promise<Record<string, CoachChange>> {
  const rows = await all<CoachChange>('coach_changes', "deleted = 0 AND kind = 'applied' AND status = 'open' AND routine_item_id IS NOT NULL", [], 'ORDER BY created_at');
  return Object.fromEntries(rows.map((r) => [r.routine_item_id!, r]));
}

/** Adjustments still waiting for their session (the exercise hasn't been done since), by routine item. */
export async function pendingAdjustments(routineId: string): Promise<Record<string, CoachChange>> {
  const [items, adj] = await Promise.all([routineItems(routineId), coachAdjustments()]);
  const out: Record<string, CoachChange> = {};
  for (const it of items) {
    const a = adj[it.id];
    if (!a) continue;
    const last = (await history(it.exercise_id, 1))[0];
    if (last && a.created_at.slice(0, 19) > last.date.slice(0, 19)) out[it.id] = a;
  }
  return out;
}

/** The user takes a coach adjustment back: the app's own rule decides the next session again. */
export async function undoAdjustment(a: CoachChange) {
  await upsert('coach_changes', { ...a, status: 'undone' });
}

/** Start a workout: creates the session and pre-fills the planned sets (not done yet). */
export async function startWorkout(routineId: string): Promise<string> {
  const r = await one<Routine>('routines', routineId);
  const id = newId();
  await upsert('workouts', { id, routine_id: routineId, title: r?.title ?? 'Treino', started_at: nowIso(), ended_at: null, notes: '', source: 'app' });
  return id;
}

/** The widget's start key: the running workout if there is one, else a new one of this routine (default: next in the rotation). */
export async function openOrStartWorkout(routineId?: string): Promise<string | null> {
  const open = await openWorkout();
  if (open) return open.id;
  const r = (await routines()).find((x) => x.id === routineId) ?? (await nextRoutine());
  return r ? startWorkout(r.id) : null;
}

export async function finishWorkout(id: string) {
  const w = await one<Workout>('workouts', id);
  if (w) await upsert('workouts', { ...w, ended_at: nowIso() });
}

export async function workoutSets(workoutId: string): Promise<SetRow[]> {
  return all<SetRow>('sets', 'deleted = 0 AND workout_id = ?', [workoutId], 'ORDER BY set_index');
}

export async function workoutNotes(workoutId: string): Promise<ExerciseNote[]> {
  return all<ExerciseNote>('exercise_notes', 'deleted = 0 AND workout_id = ?', [workoutId]);
}

export async function measurements(): Promise<Measurement[]> {
  return all<Measurement>('measurements', 'deleted = 0', [], 'ORDER BY date DESC');
}

/** Find or create "my" exercise for a library entry. */
export async function myExerciseForLibrary(lib: LibraryExercise): Promise<Exercise> {
  const existing = await all<Exercise>('exercises', 'deleted = 0 AND library_id = ?', [lib.id]);
  if (existing[0]) return existing[0];
  const step = lib.equipment === 'barbell' ? 2.5 : lib.equipment === 'dumbbell' ? 2 : lib.equipment === 'body only' ? 0 : 2.5;
  const ex: Exercise = {
    id: 'ex_' + lib.id.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name: lib.name, library_id: lib.id, unit: 'kg', step_kg: step,
    tags: [], cues: [], updated_at: nowIso(),
  };
  await upsert('exercises', ex);
  return ex;
}

export function libraryFor(ex: Exercise | null): LibraryExercise | undefined {
  if (!ex?.library_id) return undefined;
  return getLibrary().find((l) => l.id === ex.library_id);
}

export async function addItemToRoutine(routineId: string, exerciseId: string) {
  const items = await routineItems(routineId);
  await upsert('routine_items', {
    id: newId(), routine_id: routineId, exercise_id: exerciseId, position: items.length,
    sets: 3, rep_min: 8, rep_max: 12, duration_s: null, rest_s: 90, weight_kg: null,
    warmups: [], superset: null, note: '',
  });
}

export async function counts(): Promise<Record<string, number>> {
  const rows = await query<{ t: string; n: number; d: number }>(
    `SELECT 'workouts' t, COUNT(*) n, SUM(dirty) d FROM workouts UNION ALL
     SELECT 'sets', COUNT(*), SUM(dirty) FROM sets UNION ALL
     SELECT 'measurements', COUNT(*), SUM(dirty) FROM measurements UNION ALL
     SELECT 'exercises', COUNT(*), SUM(dirty) FROM exercises`,
  );
  const out: Record<string, number> = {};
  let dirty = 0;
  for (const r of rows) {
    out[r.t] = r.n;
    dirty += r.d ?? 0;
  }
  out.unsynced = dirty;
  out.lastSync = Number((await kvGet('last_sync_ms')) ?? 0);
  return out;
}

/** Daily back checks, newest first. */
export async function backChecks(days = 60): Promise<BackCheck[]> {
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  return all<BackCheck>('back_checks', 'deleted = 0 AND date >= ?', [since], 'ORDER BY date DESC');
}

/** One check per day: saving again the same day updates it. */
export async function saveBackCheck(v: { date: string; pain: number | null; stiffness_min: number | null; night_pain: boolean; note?: string }) {
  const existing = (await all<BackCheck>('back_checks', 'deleted = 0 AND date = ?', [v.date]))[0];
  await upsert('back_checks', { id: existing?.id ?? newId(), note: existing?.note ?? '', ...v });
}

// ---- stage 3: training block proposals ----

/** Find (or create) the exercise a proposed item points to: by id, then library name, then a new custom one. */
async function exerciseForProposal(p: ProposedItem, exs: Record<string, Exercise>): Promise<Exercise> {
  if (p.exercise_id && exs[p.exercise_id]) return exs[p.exercise_id];
  const name = p.name.trim().toLowerCase();
  const mine = Object.values(exs).find((e) => e.name.trim().toLowerCase() === name);
  if (mine) return mine;
  const lib = getLibrary().find((l) => l.name.trim().toLowerCase() === name);
  if (lib) return myExerciseForLibrary(lib);
  const ex: Exercise = {
    id: 'ex_custom_' + name.replace(/[^a-z0-9]+/g, '_').slice(0, 40), name: p.name.trim(), library_id: null,
    unit: 'kg', step_kg: 2.5, tags: [], cues: [], updated_at: nowIso(),
  };
  await upsert('exercises', ex);
  return ex;
}

/**
 * Make the proposal the real plan: a new block row from its start date, and each routine rewritten.
 * Unchanged exercises keep their item (pre-fill from history); changed ones become a new prescription.
 */
export async function applyProposal(p: BlockProposal) {
  const exs = await exercisesById();
  for (const r of p.plan.routines ?? []) {
    const routine = await one<Routine>('routines', r.routine_id);
    if (!routine || routine.deleted) continue;
    const d = diffRoutine(await routineItems(r.routine_id), r.items);
    for (const k of d.keep) if (k.item.position !== k.position) await upsert('routine_items', { ...k.item, position: k.position }, { touch: false });
    for (const u of d.update) await upsert('routine_items', { ...u.item, ...fromProposed(u.next), position: u.position });
    for (const a of d.add) {
      const ex = await exerciseForProposal(a.next, exs);
      exs[ex.id] = ex;
      await upsert('routine_items', { id: newId(), routine_id: r.routine_id, exercise_id: ex.id, ...fromProposed(a.next), position: a.position });
    }
    for (const x of d.remove) await softDelete('routine_items', x.id);
  }
  await upsert('blocks', { id: `block_${p.start_date.replace(/-/g, '_')}`, name: p.name, start_date: p.start_date, weeks: p.weeks, deload_weeks: p.deload_weeks });
  await upsert('block_proposals', { ...p, status: 'applied' });
}

function fromProposed(n: ProposedItem) {
  return {
    sets: n.sets, rep_min: n.rep_min, rep_max: n.rep_max, duration_s: n.duration_s, rest_s: n.rest_s,
    weight_kg: n.weight_kg, warmups: n.warmups ?? [], superset: n.superset, note: n.note ?? '',
  };
}

export async function proposals(): Promise<BlockProposal[]> {
  return all<BlockProposal>('block_proposals', 'deleted = 0', [], 'ORDER BY created_at DESC');
}

/** The proposal to show on Today: waiting for approval, or approved and waiting for its start date. */
export async function openProposal(): Promise<BlockProposal | null> {
  return (await all<BlockProposal>('block_proposals', "deleted = 0 AND status IN ('proposed', 'approved')", [], 'ORDER BY created_at DESC LIMIT 1'))[0] ?? null;
}

export async function setProposalStatus(p: BlockProposal, status: BlockProposal['status']) {
  await upsert('block_proposals', { ...p, status });
}

/**
 * Approved blocks start on their start date, or as soon as the current block's sessions are all done
 * (people often train faster than the calendar). Called when the app opens.
 */
export async function applyDueProposals(today = todayIso()): Promise<BlockProposal | null> {
  const approved = await all<BlockProposal>('block_proposals', "deleted = 0 AND status = 'approved'", [], 'ORDER BY start_date');
  if (!approved.length) return null;
  const state = await blockState();
  let applied: BlockProposal | null = null;
  for (const p of approved) {
    if (p.start_date <= today) await applyProposal(p);
    else if (state?.status.over) {
      // Early start. A session already done today belongs to the old block, so start tomorrow then.
      const doneToday = await query<{ n: number }>('SELECT COUNT(*) AS n FROM workouts WHERE deleted = 0 AND ended_at IS NOT NULL AND started_at >= ?', [today]);
      await applyProposal({ ...p, start_date: Number(doneToday[0]?.n ?? 0) > 0 ? addDay(today) : today });
    } else continue;
    applied = p;
  }
  return applied;
}

const addDay = (date: string) => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

/** Last day of a block (YYYY-MM-DD). */
export function blockEnd(b: Block): string {
  const d = new Date(b.start_date.slice(0, 10) + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + b.weeks * 7 - 1);
  return d.toISOString().slice(0, 10);
}
