import type { Unit } from './units.ts';

export type Exercise = {
  id: string;
  name: string;
  library_id: string | null;
  unit: Unit;
  step_kg: number;
  tags: string[]; // knee, hinge, core, warmup, spine, cardio
  cues: string[];
  updated_at: string;
  deleted?: number;
};

export type Routine = {
  id: string;
  title: string;
  position: number;
  notes: string;
  updated_at: string;
  deleted?: number;
};

export type RoutineItem = {
  id: string;
  routine_id: string;
  exercise_id: string;
  position: number;
  sets: number;
  rep_min: number | null;
  rep_max: number | null;
  duration_s: number | null;
  rest_s: number;
  weight_kg: number | null;
  warmups: string[];
  superset: number | null;
  note: string;
  updated_at: string;
  deleted?: number;
};

export type Workout = {
  id: string;
  routine_id: string | null;
  title: string;
  started_at: string;
  ended_at: string | null;
  notes: string;
  source: string; // hevy | app
  updated_at: string;
  deleted?: number;
};

export type SetRow = {
  id: string;
  workout_id: string;
  exercise_id: string;
  set_index: number;
  kind: 'warmup' | 'normal';
  weight_kg: number | null;
  reps: number | null;
  duration_s: number | null;
  rpe: number | null;
  updated_at: string;
  deleted?: number;
};

export type ExerciseNote = {
  id: string;
  workout_id: string;
  exercise_id: string;
  knee: number | null;
  back: number | null;
  note: string;
  updated_at: string;
  deleted?: number;
};

export type Measurement = {
  id: string;
  date: string; // YYYY-MM-DD
  weight_kg: number | null;
  waist_cm: number | null;
  chest_cm: number | null;
  note: string;
  updated_at: string;
  deleted?: number;
};

export type Block = {
  id: string;
  name: string;
  start_date: string; // YYYY-MM-DD, a training week starts here
  weeks: number;
  deload_weeks: number[]; // 1-based
  updated_at: string;
  deleted?: number;
};

export type CoachMessage = {
  id: string;
  role: 'user' | 'coach';
  kind: 'chat' | 'workout' | 'meal' | 'weekly' | 'block';
  text: string;
  ref_id: string | null; // workout id (workout), the Sunday date (weekly), proposal id (block)
  created_at: string; // local ISO
  updated_at: string;
  deleted?: number;
};

/**
 * What the coach decided after a workout (see adjust.ts). kind "applied": next session's weight for one
 * routine item, read by `suggest` as an override until the exercise is done again (status "undone" =
 * the user took it back). kind "flag": a note for the coach on the computer (status "open" until the
 * monthly review handles it, then "done").
 */
export type CoachChange = {
  id: string;
  workout_id: string;
  routine_item_id: string | null;
  exercise_id: string;
  kind: 'applied' | 'flag';
  from_kg: number | null;
  to_kg: number | null;
  text: string; // the reason (applied) or the suggestion (flag), pt-BR
  status: 'open' | 'undone' | 'done';
  created_at: string; // local ISO
  updated_at: string;
  deleted?: number;
};

export type Meal = {
  id: string;
  date: string; // YYYY-MM-DD
  eaten_at: string; // local ISO
  text: string;
  photo_path: string | null; // in the meal-photos bucket, once uploaded
  kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  coach_note: string;
  status: 'new' | 'estimated' | 'edited';
  updated_at: string;
  deleted?: number;
};

/** One past session of one exercise, most recent first in arrays. */
export type ExerciseHistory = {
  workout_id: string;
  date: string; // ISO
  sets: SetRow[]; // working sets only, in order
  knee: number | null;
  back: number | null;
};

/** Daily back check (inflammatory back pain). One per morning. */
export type BackCheck = {
  id: string;
  date: string; // YYYY-MM-DD
  pain: number | null; // 0–10, lower back right now
  stiffness_min: number | null; // how long morning stiffness lasted: 0, 15, 30, 60, 120 (= over 1 h)
  night_pain: boolean | number; // woke up from back pain (SQLite stores 0/1)
  note: string;
  updated_at: string;
  deleted?: number;
};

/** One exercise of a proposed routine (weights always kg). */
export type ProposedItem = {
  exercise_id: string | null; // null = an exercise never done before
  name: string;
  sets: number;
  rep_min: number | null;
  rep_max: number | null;
  duration_s: number | null;
  rest_s: number;
  weight_kg: number | null;
  superset: number | null;
  note: string;
  warmups: string[];
  change: 'same' | 'changed' | 'new';
  why: string;
};

/** The coach's proposal for the next training block. Approved → applied on its start date. */
export type BlockProposal = {
  id: string;
  name: string;
  start_date: string; // YYYY-MM-DD
  weeks: number;
  deload_weeks: number[];
  summary: string;
  plan: { routines?: { routine_id: string; title: string; items: ProposedItem[] }[] };
  status: 'proposed' | 'approved' | 'applied' | 'dismissed';
  created_at: string;
  updated_at: string;
  deleted?: number;
};

/** One product bought at the supermarket (read from a receipt). Values per 100 g/ml are estimates. */
export type PantryItem = {
  id: string;
  name: string; // pt-BR
  receipt_text: string; // as printed
  amount: string; // "716 g", "2 × 500 g", "10 ovos"
  kcal_100: number | null;
  protein_100: number | null;
  carbs_100: number | null;
  fat_100: number | null;
  left_pct: number; // 0–100, 0 = finished
  bought_on: string; // YYYY-MM-DD
  shop?: string | null; // as printed on the receipt
  /** null = label not looked up yet, 'fresh' = loose produce, 'none' = no label found, else the page the label values come from. */
  source?: string | null;
  created_at: string;
  updated_at: string;
  deleted?: number;
};
