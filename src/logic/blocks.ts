/**
 * Turning the coach's block proposal into routine changes (pure logic, tested).
 * Matching is by exercise: an exercise that stays keeps its routine item (and so its history-based
 * pre-fill) unless its prescription changes; then the item is rewritten and becomes a "new
 * prescription" (see progression.ts). Items the proposal leaves out are removed.
 */
import type { ProposedItem, RoutineItem } from './types.ts';

export type RoutineDiff = {
  /** Unchanged items: only their position may move (no new prescription). */
  keep: { item: RoutineItem; position: number }[];
  /** Existing items whose prescription changes. */
  update: { item: RoutineItem; next: ProposedItem; position: number }[];
  /** Exercises new to this routine. */
  add: { next: ProposedItem; position: number }[];
  remove: RoutineItem[];
};

const sameArr = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Same prescription, ignoring the weight (the pre-fill already tracks what was lifted) and the
 * wording of notes and warm-ups (the coach often rephrases them; that's not a change).
 */
export function samePrescription(a: RoutineItem, b: ProposedItem): boolean {
  return a.sets === b.sets && a.rep_min === b.rep_min && a.rep_max === b.rep_max && a.duration_s === b.duration_s
    && a.rest_s === b.rest_s && (a.superset ?? null) === (b.superset ?? null);
}

/** What differs besides sets × reps · weight, in words ("rest 90 → 120 s", "new note"). */
export function otherChanges(a: RoutineItem, b: ProposedItem): string[] {
  const out: string[] = [];
  if (a.rest_s !== b.rest_s) out.push(`descanso ${a.rest_s} → ${b.rest_s} s`);
  if ((a.superset ?? null) !== (b.superset ?? null)) out.push(b.superset == null ? 'não está mais em bi-set' : 'agora em bi-set');
  if (!sameArr(a.warmups ?? [], b.warmups ?? [])) out.push(b.warmups?.length ? `aquecimento: ${b.warmups.join(', ')}` : 'sem séries de aquecimento');
  if ((a.note ?? '').trim() !== (b.note ?? '').trim() && b.note?.trim()) out.push(`nota: ${b.note.trim()}`);
  return out;
}

export function diffRoutine(current: RoutineItem[], proposed: ProposedItem[]): RoutineDiff {
  const out: RoutineDiff = { keep: [], update: [], add: [], remove: [] };
  const used = new Set<string>();
  proposed.forEach((next, position) => {
    const match = next.exercise_id ? current.find((i) => i.exercise_id === next.exercise_id && !used.has(i.id)) : undefined;
    if (!match) return out.add.push({ next, position });
    used.add(match.id);
    if (next.change !== 'changed' && samePrescription(match, next)) out.keep.push({ item: match, position });
    else out.update.push({ item: match, next, position });
  });
  out.remove = current.filter((i) => !used.has(i.id));
  return out;
}

/** Short human summary of a diff, e.g. "2 alterados · 1 novo · 1 removido". */
export function diffSummary(d: RoutineDiff): string {
  const n = (k: number, one: string, many: string) => (k ? `${k} ${k > 1 ? many : one}` : '');
  const parts = [
    n(d.update.length, 'alterado', 'alterados'),
    n(d.add.length, 'novo', 'novos'),
    n(d.remove.length, 'removido', 'removidos'),
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'sem mudança';
}

/** The Sunday (YYYY-MM-DD) that ends the Monday–Sunday week containing `date`. */
export function weekSunday(date: string): string {
  const d = new Date(date.slice(0, 10) + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}

/**
 * Which weekly check is due now, if any: Sunday from 16:00 for that week, or Monday/Tuesday for the
 * week that just ended (if it was missed). `now` is local "YYYY-MM-DDTHH:MM:SS".
 */
export function dueWeek(now: string): string | null {
  const date = now.slice(0, 10);
  const hour = Number(now.slice(11, 13));
  const dow = new Date(date + 'T12:00:00Z').getUTCDay(); // 0 = Sunday
  if (dow === 0) return hour >= 16 ? date : null;
  if (dow === 1 || dow === 2) {
    const d = new Date(date + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - dow);
    return d.toISOString().slice(0, 10);
  }
  return null;
}
