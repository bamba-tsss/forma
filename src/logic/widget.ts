// What the home screen widget says. Pure: src/widget/state.ts reads the database, this decides the words.
import type { Exercise } from './types.ts';
import { fmtDuration, fmtWeight } from './units.ts';

export type WidgetState = 'start' | 'continue' | 'done' | 'idle';
export type WidgetRow = { name: string; what: string; done: boolean };
export type WidgetView = {
  state: WidgetState;
  /** Small caps line over the title. */
  kicker: string;
  title: string;
  /** Lines under the title, most important first (a small widget shows only the first). */
  lines: string[];
  rows: WidgetRow[];
  /** The plate's slots, one per exercise of the workout in the title: true once done. */
  slots: boolean[];
  /** Deep link behind the plate's hub. */
  uri: string;
  /** Spoken label of the hub. */
  a11y: string;
};

type PlannedSet = { weight_kg: number | null; reps: number | null; duration_s: number | null };
export type WidgetItem = { exercise: Pick<Exercise, 'id' | 'name' | 'unit'>; sets: PlannedSet[] };

/** "1 - Lower A - Hinge" → "Lower A - Hinge". */
export const shortTitle = (title: string) => title.replace(/^\d+ - /, '');
/** "1 - Lower A - Hinge" → "Lower A". */
export const tagOf = (title: string) => shortTitle(title).split(' - ')[0];

/** "3 × 8 · 72,5 kg", "3 × 45s" (same words as the routine list on Hoje). */
export function setsText({ exercise, sets }: WidgetItem): string {
  const s = sets[0];
  if (s?.duration_s) return `${sets.length} × ${fmtDuration(s.duration_s)}`;
  return `${sets.length} × ${s?.reps ?? '?'} · ${fmtWeight(s?.weight_kg, exercise.unit)}`;
}

/** One row per exercise; done when as many working sets are logged as planned. */
export function widgetRows(items: WidgetItem[], logged: { exercise_id: string; kind: string }[] = []): WidgetRow[] {
  return items.map((it) => {
    const n = logged.filter((s) => s.kind === 'normal' && s.exercise_id === it.exercise.id).length;
    return { name: it.exercise.name, what: setsText(it), done: n > 0 && n >= it.sets.length };
  });
}

const count = (n: number) => `${n} ${n === 1 ? 'exercício' : 'exercícios'}`;

export function startView(r: { id: string; title: string }, items: WidgetItem[], minutes: number, cycle?: string): WidgetView {
  return {
    state: 'start', kicker: 'Próximo treino', title: tagOf(r.title),
    lines: [`${count(items.length)} · ~${minutes} min`, ...(cycle ? [cycle] : [])],
    rows: widgetRows(items), slots: items.map(() => false), uri: `forma://start?routine=${encodeURIComponent(r.id)}`,
    a11y: `Começar treino ${shortTitle(r.title)}, ${count(items.length)}, cerca de ${minutes} minutos`,
  };
}

export function continueView(w: { id: string; title: string }, rows: WidgetRow[]): WidgetView {
  const done = rows.filter((r) => r.done).length;
  const now = rows.find((r) => !r.done);
  return {
    state: 'continue', kicker: 'Em andamento', title: tagOf(w.title),
    lines: [...(rows.length ? [`${done} de ${rows.length} feitos`] : []), ...(now ? [`${now.name} · ${now.what}`] : [])],
    rows, slots: rows.map((r) => r.done), uri: `forma://workout/${encodeURIComponent(w.id)}`,
    a11y: `Continuar treino ${shortTitle(w.title)}, ${done} de ${count(rows.length)} feitos`,
  };
}

/** `exercises`: how many the finished workout had. The rows are the next routine's. */
export function doneView(w: { id: string; title: string; started_at: string; ended_at: string | null }, exercises: number, nextTitle: string | null, nextItems: WidgetItem[]): WidgetView {
  const mins = w.ended_at ? Math.max(1, Math.round((Date.parse(w.ended_at) - Date.parse(w.started_at)) / 60000)) : null;
  return {
    state: 'done', kicker: `${tagOf(w.title)}${mins ? ` · ${mins} min` : ''}`, title: 'Treino feito',
    lines: nextTitle ? [`próximo: ${tagOf(nextTitle)}`] : [],
    rows: widgetRows(nextItems), slots: Array.from({ length: exercises }, () => true), uri: `forma://workout/${encodeURIComponent(w.id)}`,
    a11y: `Treino feito, ${shortTitle(w.title)}. Ver resumo`,
  };
}

export const idleView: WidgetView = {
  state: 'idle', kicker: 'Forma', title: 'Nenhuma rotina', lines: ['abra o app para começar'],
  rows: [], slots: [], uri: 'forma://treino', a11y: 'Nenhuma rotina ainda. Abrir Treino',
};
