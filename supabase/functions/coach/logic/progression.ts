/**
 * Pre-fill rules from the coach:
 * - Double progression: work in the rep range; when every set hits the top, add the smallest jump.
 * - Otherwise keep the weight and beat last time by 1 rep per set.
 * - Deload week: same weight, about half the sets.
 * - Knee 4/10 or worse last time on a knee exercise: -20% load.
 * - Hinges: never to failure (RPE 7-8). Back pain 4/10+ last time: no increase.
 * - A new prescription (routine edited after the last session) wins over history.
 * - A weight the coach set in its post-workout comment (`override`, see adjust.ts) wins over the rule
 *   for the next session only: it expires once the exercise is done again.
 */
import type { Block, Exercise, ExerciseHistory, RoutineItem } from './types.ts';
import { fmtWeight, roundToStep } from './units.ts';

export type PlannedSet = { weight_kg: number | null; reps: number | null; duration_s: number | null };

/** The coach's post-workout adjustment for the next session (a `coach_changes` row, kind "applied"). */
export type Override = { weight_kg: number; at: string; why: string };

export type Suggestion = {
  sets: PlannedSet[];
  reason: string;
  flags: string[];
  last: string | null; // "65 kg × 7, 7"
  /** Last session's working sets in order (set i of today ↔ lastSets[i]), for the "última" line under each set. */
  lastSets: PlannedSet[];
};

/**
 * Where a block stands, counted in finished sessions, not calendar weeks. A "week" of the plan is one
 * full rotation of the routines (1 Lower A → 2 Upper B → 3 Lower B → 4 Upper A), whatever the dates:
 * if you train 4 times in 5 days the next rotation starts the day after; a missed day just pushes it.
 */
export type BlockStatus = {
  /** Cycle (= plan week, 1-based) of the NEXT session. Can be > block.weeks when the block is done. */
  cycle: number;
  /** Sessions finished in this block. */
  done: number;
  perCycle: number;
  /** Sessions finished in the current cycle (0 = the next one starts a new cycle). */
  inCycle: number;
  /** The next session is a deload session. */
  deload: boolean;
  /** Every cycle of the block is done: time for the next block. */
  over: boolean;
  /** Sessions left in the block. */
  left: number;
};

export function blockStatus(block: Pick<Block, 'weeks' | 'deload_weeks'>, perCycle: number, sessionsDone: number): BlockStatus {
  const per = Math.max(1, perCycle);
  const done = Math.max(0, sessionsDone);
  const cycle = Math.floor(done / per) + 1;
  const total = block.weeks * per;
  return {
    cycle, done, perCycle: per, inCycle: done % per,
    deload: cycle <= block.weeks && block.deload_weeks.includes(cycle),
    over: done >= total, left: Math.max(0, total - done),
  };
}

export function describeLast(h: ExerciseHistory | undefined, ex: Exercise): string | null {
  if (!h || !h.sets.length) return null;
  const s0 = h.sets[0];
  if (s0.duration_s && !s0.reps) return h.sets.map((s) => `${s.duration_s}s`).join(', ');
  const top = Math.max(...h.sets.map((s) => s.weight_kg ?? 0));
  const reps = h.sets.filter((s) => (s.weight_kg ?? 0) === top).map((s) => s.reps ?? 0);
  return `${fmtWeight(top, ex.unit)} × ${reps.join(', ')}`;
}

export function suggest(
  item: RoutineItem,
  ex: Exercise,
  history: ExerciseHistory[],
  opts: { deload: boolean; lastWasDeload: boolean; override?: Override | null },
): Suggestion {
  const flags: string[] = [];
  const isWarmupLike = ex.tags.includes('warmup');
  const n = opts.deload && !isWarmupLike ? Math.max(1, Math.ceil(item.sets / 2)) : item.sets;
  const rmin = item.rep_min;
  const rmax = item.rep_max ?? item.rep_min;
  const last = history.find((h) => h.sets.length > 0);
  const lastText = describeLast(last, ex);
  const lastSets: PlannedSet[] = (last?.sets ?? []).map((s) => ({ weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s }));
  const make = (w: number | null, reps: (number | null)[], dur: number | null = null): PlannedSet[] =>
    Array.from({ length: n }, (_, i) => ({ weight_kg: w, reps: reps[Math.min(i, reps.length - 1)] ?? null, duration_s: dur }));

  if (ex.tags.includes('hinge')) flags.push('Nunca até a falha: pare com 2–3 reps sobrando (RPE 7–8).');
  if (ex.tags.includes('knee')) flags.push('Anote o joelho X/10.');

  // Timed holds (wall sit, bike, stretching)
  if (item.duration_s) {
    return { sets: make(null, [null], item.duration_s), reason: opts.deload ? 'Deload: mesmo tempo.' : 'Mesmo tempo do plano.', flags, last: lastText, lastSets };
  }

  // New prescription or never done
  const prescribedAfterLast = !last || item.updated_at.slice(0, 10) > last.date.slice(0, 10);

  // The coach adjusted the weight after the last session (and the routine wasn't edited since).
  const ov = opts.override;
  if (ov && last && ex.step_kg && ov.at.slice(0, 19) > last.date.slice(0, 19) && !(prescribedAfterLast && item.updated_at.slice(0, 19) > ov.at.slice(0, 19))) {
    const was = Math.max(...last.sets.map((s) => s.weight_kg ?? 0));
    const done = last.sets.filter((s) => (s.weight_kg ?? 0) === was).map((s) => s.reps ?? 0);
    const reps: (number | null)[] = opts.deload ? [rmin ?? rmax]
      : ov.weight_kg > was ? [rmin ?? rmax]
      : ov.weight_kg < was ? [rmax ?? rmin]
      : Array.from({ length: n }, (_, i) => {
          const prev = done[i] ?? done[done.length - 1] ?? rmin ?? 0;
          return rmax != null ? Math.min(rmax, prev + 1) : prev + 1;
        });
    const what = ov.weight_kg === was ? `mantido em ${fmtWeight(was, ex.unit)}` : `${fmtWeight(was, ex.unit)} → ${fmtWeight(ov.weight_kg, ex.unit)}`;
    return { sets: make(ov.weight_kg, reps), reason: `Ajustado pelo coach: ${what}.${ov.why ? ' ' + ov.why : ''}`, flags, last: lastText, lastSets };
  }
  if (prescribedAfterLast) {
    const reps = rmax ?? rmin;
    return {
      sets: make(item.weight_kg, [reps]),
      reason: last ? 'Nova prescrição do coach.' : item.weight_kg == null ? 'Primeira vez: faça as reps prescritas.' : 'Primeira vez: comece com o peso prescrito.',
      flags,
      last: lastText,
      lastSets,
    };
  }

  const top = Math.max(...last.sets.map((s) => s.weight_kg ?? 0));
  const topSets = last.sets.filter((s) => (s.weight_kg ?? 0) === top);
  const lastReps = topSets.map((s) => s.reps ?? 0);
  const bodyweight = !ex.step_kg && top === 0;

  // Knee rule
  if (ex.tags.includes('knee') && last.knee != null && last.knee >= 4) {
    const w = bodyweight ? null : roundToStep(top * 0.8, ex.unit, ex.step_kg);
    return {
      sets: make(w, [rmin ?? rmax]),
      reason: `Joelho estava ${last.knee}/10 na última vez → ${bodyweight ? 'amplitude menor' : '−20% de carga'}. Só na amplitude sem dor.`,
      flags,
      last: lastText,
      lastSets,
    };
  }

  if (opts.deload) {
    return { sets: make(bodyweight ? null : top, [rmin ?? rmax]), reason: 'Deload: mesmo peso, metade das séries, leve (RPE 6–7).', flags, last: lastText, lastSets };
  }

  if (opts.lastWasDeload) {
    return { sets: make(bodyweight ? null : top, [rmax ?? rmin]), reason: 'Depois do deload: mesmo peso, todas as séries. Bata o topo da faixa em todas.', flags, last: lastText, lastSets };
  }

  const allTop = rmax != null && topSets.length >= item.sets && lastReps.every((r) => r >= rmax);
  const backBlocked = ex.tags.includes('hinge') && last.back != null && last.back >= 4;

  if (allTop && !backBlocked) {
    if (bodyweight) {
      flags.push('Todas as séries no topo da faixa: adicione um pouco de peso (cinto/colete) ou faça mais devagar.');
      return { sets: make(null, [rmax]), reason: 'Topo da faixa em todas as séries na última vez.', flags, last: lastText, lastSets };
    }
    const w = roundToStep(top + ex.step_kg, ex.unit, ex.step_kg);
    return {
      sets: make(w, [rmin]),
      reason: `Todas as séries bateram ${rmax} na última vez → +${fmtWeight(w - top, ex.unit)}. Comece com ${rmin} reps e vá subindo de novo.`,
      flags,
      last: lastText,
      lastSets,
    };
  }

  // Beat last time by one rep per set, capped at the top of the range
  const target = Array.from({ length: n }, (_, i) => {
    const prev = lastReps[i] ?? lastReps[lastReps.length - 1] ?? rmin ?? 0;
    return rmax != null ? Math.min(rmax, prev + 1) : prev + 1;
  });
  const reason = backBlocked
    ? `Lombar estava ${last.back}/10 na última vez: mesmo peso, sem aumento.`
    : topSets.length < item.sets
      ? `Mesmo peso. Na última vez só ${topSets.length} de ${item.sets} séries: faça todas hoje.`
      : 'Mesmo peso, supere a última vez com +1 rep por série.';
  return { sets: make(bodyweight ? null : top, target), reason, flags, last: lastText, lastSets };
}

/** Next routine in the fixed rotation, after the last one done. */
export function nextRoutineId(routineIdsInOrder: string[], lastDoneRoutineId: string | null): string | null {
  if (!routineIdsInOrder.length) return null;
  const i = lastDoneRoutineId ? routineIdsInOrder.indexOf(lastDoneRoutineId) : -1;
  return routineIdsInOrder[(i + 1) % routineIdsInOrder.length];
}

export function estimateMinutes(items: RoutineItem[], deload: boolean): number {
  let s = 0;
  for (const it of items) {
    const sets = deload ? Math.ceil(it.sets / 2) : it.sets;
    const work = it.duration_s ?? 40;
    s += sets * work + sets * (it.superset != null && it.rest_s === 0 ? 0 : it.rest_s) + it.warmups.length * 60;
  }
  return Math.round(s / 60);
}
