import { lastFinishedWorkout, nextRoutine, openWorkout, planFor, workoutSets, type Plan } from '../data';
import { todayIso } from '../db';
import { estimateMinutes } from '../logic/progression';
import { continueView, doneView, idleView, startView, widgetRows, type WidgetItem, type WidgetView } from '../logic/widget';

const toItems = (p: Plan): WidgetItem[] => p.items.map(({ exercise, suggestion }) => ({ exercise, sets: suggestion.sets }));

/** The widget's content, read from the phone's own database: the same rules as Hoje, and it works offline. */
export async function widgetView(): Promise<WidgetView> {
  const open = await openWorkout();
  if (open) {
    const [plan, sets] = await Promise.all([open.routine_id ? planFor(open.routine_id, open.started_at, open.id) : null, workoutSets(open.id)]);
    return continueView(open, plan ? widgetRows(toItems(plan), sets) : []);
  }
  const [last, next] = await Promise.all([lastFinishedWorkout(), nextRoutine()]);
  const plan = next ? await planFor(next.id) : null;
  if (last?.ended_at && last.started_at.slice(0, 10) === todayIso()) {
    const exercises = new Set((await workoutSets(last.id)).map((s) => s.exercise_id)).size;
    return doneView(last, exercises, next?.title ?? null, plan ? toItems(plan) : []);
  }
  if (!next || !plan) return idleView;
  const { block, status, deload } = plan;
  const cycle = deload ? 'ciclo de descarga' : block && status && !status.over ? `ciclo ${status.cycle}/${block.weeks}` : undefined;
  return startView(next, toItems(plan), estimateMinutes(plan.items.map((p) => p.item), deload), cycle);
}
