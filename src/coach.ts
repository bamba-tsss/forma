import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { all, kvGet, kvSet, newId, nowIso, one, todayIso, upsert, type TableName } from './db';
import { addDays, dayPlan, foodNote, readGoals, totals, weekSummary, type Day, type DayPlan, type Goals, type Week } from './logic/food';
import { inStock, PANTRY_DAYS } from './logic/pantry';
import type { BlockProposal, CoachMessage, Meal, PantryItem } from './logic/types';
import { supabase, syncNow } from './sync';

/** The in-app coach: a Supabase function that calls Claude (supabase/functions/coach). Needs internet. */

/** Settings: rest-day and training-day kcal, one protein target (logic/food.ts `Goals`). */
export async function getGoals(): Promise<Goals> {
  return readGoals(await kvGet('food_targets'));
}

export async function setGoals(g: Goals) {
  await kvSet('food_targets', JSON.stringify(g));
}

/** Dates switched on by hand with "Treino hoje" (phone only, kept ~3 weeks). */
async function manualTrainDays(): Promise<string[]> {
  const raw = await kvGet('train_days');
  return raw ? JSON.parse(raw) : [];
}

export async function setTrainToday(on: boolean, date = todayIso()) {
  const list = (await manualTrainDays()).filter((d) => d !== date && d >= addDays(date, -21));
  await kvSet('train_days', JSON.stringify(on ? [...list, date] : list));
}

/**
 * Dates from `from` to `to` that count as training days: a workout started or logged that day
 * (any routine, finished or not), or "Treino hoje" switched on. `workout` = the dates with a workout.
 */
export async function trainDays(from: string, to: string): Promise<{ all: string[]; workout: string[] }> {
  const [ws, manual] = await Promise.all([
    all<{ started_at: string }>('workouts', 'deleted = 0 AND started_at >= ? AND started_at < ?', [from, addDays(to, 1)]),
    manualTrainDays(),
  ]);
  const workout = [...new Set(ws.map((w) => w.started_at.slice(0, 10)))];
  return { all: [...new Set([...workout, ...manual.filter((d) => d >= from && d <= to)])], workout };
}

/**
 * The target for one date: rest or training day, after the last days (a big day is paid back over the
 * next 2–3, low protein adds a little: logic/food.ts) and the week so far. Used by Food, Today and every coach call.
 */
export async function foodPlan(date = todayIso()): Promise<{ plan: DayPlan; week: Week; workoutToday: boolean }> {
  const [goals, meals, train] = await Promise.all([
    getGoals(),
    all<Meal>('meals', 'deleted = 0 AND date >= ? AND date <= ?', [addDays(date, -8), date]),
    trainDays(addDays(date, -8), date),
  ]);
  const days: Day[] = [...new Set(meals.map((m) => m.date))].map((d) => {
    const t = totals(meals.filter((m) => m.date === d));
    return { date: d, kcal: t.kcal, protein: t.protein };
  });
  return { plan: dayPlan(goals, days, date, train.all), week: weekSummary(goals, days, date, train.all), workoutToday: train.workout.includes(date) };
}

async function call(body: Record<string, unknown>, date = todayIso()): Promise<Record<string, any[]>> {
  if (!supabase) throw new Error('O banco de dados online não está configurado nesta versão.');
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) throw new Error('Entre (na aba Mais) para falar com o coach.');
  // The coach reads the online copy, so upload what's on the phone first.
  await syncNow();
  // The coach gets the adjusted targets of that day and the week so far, the same numbers the bars show.
  const { plan, week } = await foodPlan(date);
  const { data, error } = await supabase.functions.invoke('coach', {
    body: { ...body, now: nowIso(), targets: plan.target, food: foodNote(plan, week, date) },
  });
  if (error) {
    let msg = error.message;
    try {
      const j = await (error as any).context?.json?.();
      if (j?.error) msg = j.error;
    } catch {}
    if (/Failed to send|fetch|network/i.test(msg)) msg = 'Sem conexão com o coach. Vai funcionar quando você estiver online.';
    throw new Error(msg);
  }
  // Save the answer on the phone right away (already online, so not dirty).
  for (const [t, rows] of Object.entries(data ?? {})) {
    if (t === 'error') continue;
    for (const r of rows as any[]) {
      // A level set by hand while the coach was working stays (and is pushed with the coach's values).
      const mine = t === 'pantry_items' ? await one<PantryItem & { dirty: number }>('pantry_items', r.id) : null;
      if (mine?.dirty) await upsert('pantry_items', { ...r, left_pct: mine.left_pct, deleted: mine.deleted });
      else await upsert(t as TableName, r, { dirty: false, touch: false });
    }
  }
  return data;
}

// ---- chat ----

export async function chatMessages(limit = 200): Promise<CoachMessage[]> {
  const rows = await all<CoachMessage>('coach_messages', 'deleted = 0', [], `ORDER BY created_at DESC LIMIT ${limit}`);
  return rows.reverse();
}

/** Save the user's message on the phone (works offline), then ask the coach. */
export async function sendChat(text: string): Promise<void> {
  const now = nowIso();
  await upsert('coach_messages', { id: newId(), role: 'user', kind: 'chat', text: text.trim(), ref_id: null, created_at: now });
  await call({ action: 'chat' });
}

/** Ask again (e.g. the last message went out while offline). */
export async function retryChat(): Promise<void> {
  await call({ action: 'chat' });
}

// ---- workouts ----

export async function workoutComment(workoutId: string): Promise<CoachMessage | null> {
  const rows = await all<CoachMessage>('coach_messages', "deleted = 0 AND kind = 'workout' AND ref_id = ?", [workoutId], 'ORDER BY created_at DESC LIMIT 1');
  return rows[0] ?? null;
}

export async function askWorkoutComment(workoutId: string): Promise<CoachMessage> {
  const out = await call({ action: 'workout', workout_id: workoutId });
  return out.coach_messages[0];
}

export async function latestWorkoutComment(): Promise<CoachMessage | null> {
  const rows = await all<CoachMessage>('coach_messages', "deleted = 0 AND kind = 'workout'", [], 'ORDER BY created_at DESC LIMIT 1');
  return rows[0] ?? null;
}

// ---- food ----

export async function mealsOn(date: string): Promise<Meal[]> {
  return all<Meal>('meals', 'deleted = 0 AND date = ?', [date], 'ORDER BY eaten_at');
}

export async function recentMeals(days = 45): Promise<Meal[]> {
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  return all<Meal>('meals', 'deleted = 0 AND date >= ?', [since], 'ORDER BY eaten_at DESC');
}

/** Photo kept on the phone (base64 JPEG) until the coach has seen it; also used for the thumbnail. */
export const photoKey = (mealId: string) => `meal_photo_${mealId}`;

export async function mealPhoto(mealId: string): Promise<string | null> {
  return kvGet(photoKey(mealId));
}

/** Take or pick a photo, shrunk to a JPEG of `side` px (1024 is enough for a plate; receipts need more to be readable). */
export async function pickPhoto(source: 'camera' | 'library', side = 1024): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('A permissão da câmera está desligada. Ative em Configurações do Android → Apps → Coach.');
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  const wide = (a.width ?? 0) >= (a.height ?? 0);
  const out = await manipulateAsync(a.uri, [{ resize: wide ? { width: side } : { height: side } }], { compress: 0.6, format: SaveFormat.JPEG, base64: true });
  return out.base64 ?? null;
}

export async function addMeal(m: { date: string; text: string; photo?: string | null; copyFrom?: Meal }): Promise<Meal> {
  const now = nowIso();
  const meal: Meal = {
    id: newId(), date: m.date, eaten_at: m.date === now.slice(0, 10) ? now : `${m.date}T12:00:00`, text: m.text.trim(), photo_path: null,
    kcal: m.copyFrom?.kcal ?? null, protein_g: m.copyFrom?.protein_g ?? null, carbs_g: m.copyFrom?.carbs_g ?? null, fat_g: m.copyFrom?.fat_g ?? null,
    coach_note: '', status: m.copyFrom ? 'edited' : 'new', updated_at: now,
  };
  await upsert('meals', meal);
  if (m.photo) await kvSet(photoKey(meal.id), m.photo);
  return meal;
}

/** Ask the coach for kcal/protein. Sends the photo if there is one on the phone. */
export async function estimateMeal(mealId: string): Promise<Meal> {
  const photo = await mealPhoto(mealId);
  const meal = (await all<Meal>('meals', 'id = ?', [mealId]))[0];
  const out = await call({ action: 'meal', meal_id: mealId, photo_base64: photo ?? undefined, pantry: true }, meal?.date);
  return out.meals[0];
}

export async function editMeal(meal: Meal, patch: Partial<Meal>) {
  await upsert('meals', { ...meal, ...patch, status: 'edited' });
}

// ---- pantry (what the supermarket receipts say is at home) ----

/** Recent purchases, newest first: what is left, and what is finished (to bring back after a wrong guess). */
export async function pantry(): Promise<{ left: PantryItem[]; out: PantryItem[] }> {
  const today = todayIso();
  const rows = await all<PantryItem>('pantry_items', 'deleted = 0 AND bought_on >= ?', [addDays(today, -PANTRY_DAYS)], 'ORDER BY bought_on DESC, name');
  return { left: inStock(rows, today), out: rows.filter((i) => i.left_pct <= 0) };
}

/** Send a receipt photo to the coach. Returns how many products were added (0 = this receipt was already in). */
export async function readReceipt(photo: string): Promise<number> {
  const out = await call({ action: 'receipt', photo_base64: photo });
  return (out.pantry_items ?? []).filter((i) => !i.deleted).length;
}

/** Products per call (each one can take a few searches, and a call has ~2 minutes) and calls at the same time. */
const LABEL_BATCH = 3;
const LABEL_CALLS = 3;
let labelRun: Promise<void> | null = null;

/** How many products still have only the coach's first estimate. */
export async function labelsPending(): Promise<number> {
  const { left, out } = await pantry();
  return [...left, ...out].filter((i) => !i.source).length;
}

/**
 * Replace the estimates with the values on the products' labels, a few products at a time. Each product is looked up
 * once; what fails (offline, too slow) stays pending and is tried again the next time the pantry opens.
 */
export function findLabels(onProgress: () => void): Promise<void> {
  labelRun ??= (async () => {
    const { left, out } = await pantry();
    const ids = [...left, ...out].filter((i) => !i.source).map((i) => i.id);
    const batches: string[][] = [];
    for (let i = 0; i < ids.length; i += LABEL_BATCH) batches.push(ids.slice(i, i + LABEL_BATCH));
    let failed: unknown = null;
    const worker = async () => {
      for (let b = batches.shift(); b && !failed; b = batches.shift()) {
        try {
          await call({ action: 'labels', ids: b });
          onProgress();
        } catch (e) {
          failed = e;
        }
      }
    };
    await Promise.all(Array.from({ length: LABEL_CALLS }, worker));
    if (failed) throw failed;
  })().finally(() => (labelRun = null));
  return labelRun;
}

export async function setPantryLeft(item: PantryItem, left_pct: number) {
  await upsert('pantry_items', { ...item, left_pct });
}

// ---- stage 3: weekly check and block proposals ----

export async function weeklyCheck(week: string): Promise<CoachMessage | null> {
  const rows = await all<CoachMessage>('coach_messages', "deleted = 0 AND kind = 'weekly' AND ref_id = ?", [week], 'LIMIT 1');
  return rows[0] ?? null;
}

export async function latestWeeklyCheck(): Promise<CoachMessage | null> {
  const rows = await all<CoachMessage>('coach_messages', "deleted = 0 AND kind = 'weekly'", [], 'ORDER BY ref_id DESC LIMIT 1');
  return rows[0] ?? null;
}

/** Ask the coach for the weekly check of the week ending on `week` (a Sunday). Safe to call twice. */
export async function askWeeklyCheck(week: string): Promise<CoachMessage> {
  const out = await call({ action: 'weekly', week });
  return out.coach_messages[0];
}

/** Ask the coach to propose the next block (optionally reworking the last proposal with feedback). Takes ~1 min. */
export async function askBlockProposal(feedback?: string): Promise<BlockProposal> {
  const out = await call({ action: 'block', feedback });
  return out.block_proposals[0];
}
