/**
 * What the coach may change by itself after a workout.
 * The coach function asks Claude for one decision per exercise; `resolve` turns each into what really
 * happens, inside guard rails, and `renderLines` writes the "next time" lines of the comment from the
 * result. The text and the next session's pre-filled numbers therefore come from the same data.
 *
 * - auto:  the app's rule (progression.ts `suggest`) decides. Nothing is stored.
 * - set:   the coach overrides the next session's weight. Stored as a `coach_changes` row (kind
 *          "applied") that `suggest` reads as `override`. Weight only, at most one step above today's
 *          top weight, any size down, never up when the knee/back was 4/10+ today or the next session
 *          is a deload.
 * - flag:  anything else (sets, rep range, swapping exercises…): logged for the coach on the computer
 *          (`coach_changes`, kind "flag"), not applied.
 *
 * This file is copied into the coach function (scripts/sync_logic.sh): no React Native imports here.
 */
import type { Suggestion } from './progression.ts';
import type { Exercise, ExerciseHistory, RoutineItem } from './types.ts';
import { fmtWeight, LB, roundToStep } from './units.ts';

export type Decision = { exercise_id: string; action: 'auto' | 'set' | 'flag'; weight_kg: number | null; why: string };

export type Outcome =
  | { kind: 'auto'; exercise_id: string; from_kg: number | null; to_kg: number | null }
  | { kind: 'applied'; exercise_id: string; from_kg: number; to_kg: number; why: string }
  | { kind: 'flag'; exercise_id: string; text: string };

export type AdjustContext = {
  item: RoutineItem;
  ex: Exercise;
  /** This exercise in the workout that just ended (undefined = skipped today). */
  today: ExerciseHistory | undefined;
  /** What the app's rule will pre-fill next time, with no override. */
  rule: Suggestion;
  /** The next session of this routine is a deload: no increases. */
  nextDeload: boolean;
};

const same = (a: number | null, b: number | null) => a != null && b != null && Math.abs(a - b) < 0.01;

/** One plate/pin up, in kg (lb machines move in 5 lb jumps or more). */
export function stepUpKg(ex: Pick<Exercise, 'unit' | 'step_kg'>): number {
  return ex.unit === 'lb' ? Math.max(5, Math.round(ex.step_kg / LB / 5) * 5) * LB : ex.step_kg;
}

export function topWeight(h: ExerciseHistory | undefined): number | null {
  if (!h || !h.sets.length) return null;
  const top = Math.max(...h.sets.map((s) => s.weight_kg ?? 0));
  return top > 0 ? top : null;
}

/** The highest weight the coach may set for the next session, or null when it can't set one. */
export function maxAllowedKg(c: AdjustContext): number | null {
  const top = topWeight(c.today);
  if (c.item.duration_s || !c.ex.step_kg || top == null) return null;
  const ruleKg = c.rule.sets[0]?.weight_kg ?? null;
  const pain = (c.ex.tags.includes('knee') && (c.today?.knee ?? 0) >= 4) || (c.ex.tags.includes('hinge') && (c.today?.back ?? 0) >= 4);
  if (pain) return Math.min(top, ruleKg ?? top); // the knee rule already takes 20% off: never above that
  if (c.nextDeload) return top;
  return roundToStep(top + stepUpKg(c.ex), c.ex.unit, c.ex.step_kg);
}

export function resolve(d: Decision | undefined, c: AdjustContext): Outcome[] {
  const id = c.item.exercise_id;
  const top = topWeight(c.today);
  const ruleKg = c.rule.sets[0]?.weight_kg ?? null;
  const auto: Outcome = { kind: 'auto', exercise_id: id, from_kg: top, to_kg: ruleKg };
  const why = (d?.why ?? '').trim();
  if (!d || d.action === 'auto') return [auto];
  if (d.action === 'flag') return why ? [auto, { kind: 'flag', exercise_id: id, text: why }] : [auto];

  const max = maxAllowedKg(c);
  const asked = d.weight_kg;
  if (max == null || top == null || asked == null || !Number.isFinite(asked) || asked <= 0) {
    // Nothing the app can set (timed, bodyweight, skipped today): keep the rule, pass the idea on.
    const text = [asked != null && asked > 0 ? `${fmtWeight(asked, c.ex.unit)} na próxima.` : '', why].filter(Boolean).join(' ');
    return text ? [auto, { kind: 'flag', exercise_id: id, text }] : [auto];
  }
  const out: Outcome[] = [];
  let w = roundToStep(asked, c.ex.unit, c.ex.step_kg);
  if (w > max + 0.01) {
    out.push({ kind: 'flag', exercise_id: id, text: `O coach do app queria ${fmtWeight(w, c.ex.unit)}; o app só deixou ${fmtWeight(max, c.ex.unit)}. ${why}`.trim() });
    w = max;
  }
  if (w <= 0) return [auto, ...out];
  if (same(w, ruleKg)) return [auto, ...out]; // the rule does exactly this already
  return [{ kind: 'applied', exercise_id: id, from_kg: top, to_kg: w, why }, ...out];
}

const dot = (s: string) => (s && !/[.!?…]$/.test(s) ? s + '.' : s);

/** The "next time" lines the app adds under the coach's comment (Markdown, pt-BR). */
export function renderLines(outcomes: Outcome[], exs: Record<string, Pick<Exercise, 'name' | 'unit'>>): string[] {
  const applied: string[] = [];
  const auto: string[] = [];
  const flags: string[] = [];
  for (const o of outcomes) {
    const e = exs[o.exercise_id];
    if (!e) continue;
    const f = (kg: number | null) => fmtWeight(kg, e.unit);
    if (o.kind === 'applied') {
      applied.push(same(o.from_kg, o.to_kg)
        ? `- **Já ajustei:** ${e.name} fica em ${f(o.to_kg)} na próxima. ${dot(o.why)}`.trim()
        : `- **Já ajustei:** ${e.name} ${f(o.from_kg)} → ${f(o.to_kg)} na próxima. ${dot(o.why)}`.trim());
    } else if (o.kind === 'auto') {
      if (o.from_kg == null || o.to_kg == null || same(o.from_kg, o.to_kg)) continue;
      auto.push(`- **${o.to_kg > o.from_kg ? 'Sobe' : 'Desce'} sozinho:** ${e.name} ${f(o.from_kg)} → ${f(o.to_kg)} na próxima.`);
    } else {
      flags.push(`- **Anotei para o coach no computador:** ${e.name}: ${dot(o.text)}`);
    }
  }
  return [...applied, ...auto, ...flags];
}
