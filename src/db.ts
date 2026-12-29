import * as SQLite from 'expo-sqlite';

/**
 * Local database on the phone: the app works fully offline (gym basement).
 * Every row has `dirty = 1` until it's pushed to the online database (see sync.ts).
 * Arrays are stored as JSON text.
 */
export const TABLES = {
  exercises: { cols: ['name', 'library_id', 'unit', 'step_kg', 'tags', 'cues'], json: ['tags', 'cues'] },
  routines: { cols: ['title', 'position', 'notes'], json: [] },
  routine_items: {
    cols: ['routine_id', 'exercise_id', 'position', 'sets', 'rep_min', 'rep_max', 'duration_s', 'rest_s', 'weight_kg', 'warmups', 'superset', 'note'],
    json: ['warmups'],
  },
  blocks: { cols: ['name', 'start_date', 'weeks', 'deload_weeks'], json: ['deload_weeks'] },
  workouts: { cols: ['routine_id', 'title', 'started_at', 'ended_at', 'notes', 'source'], json: [] },
  sets: { cols: ['workout_id', 'exercise_id', 'set_index', 'kind', 'weight_kg', 'reps', 'duration_s', 'rpe'], json: [] },
  exercise_notes: { cols: ['workout_id', 'exercise_id', 'knee', 'back', 'note'], json: [] },
  measurements: { cols: ['date', 'weight_kg', 'waist_cm', 'chest_cm', 'note'], json: [] },
  coach_messages: { cols: ['role', 'kind', 'text', 'ref_id', 'created_at'], json: [] },
  meals: { cols: ['date', 'eaten_at', 'text', 'photo_path', 'kcal', 'protein_g', 'carbs_g', 'fat_g', 'coach_note', 'status'], json: [] },
  back_checks: { cols: ['date', 'pain', 'stiffness_min', 'night_pain', 'note'], json: [], bool: ['night_pain'] },
  block_proposals: { cols: ['name', 'start_date', 'weeks', 'deload_weeks', 'summary', 'plan', 'status', 'created_at'], json: ['deload_weeks', 'plan'] },
  coach_changes: { cols: ['workout_id', 'routine_item_id', 'exercise_id', 'kind', 'from_kg', 'to_kg', 'text', 'status', 'created_at'], json: [] },
  pantry_items: { cols: ['name', 'receipt_text', 'amount', 'kcal_100', 'protein_100', 'carbs_100', 'fat_100', 'left_pct', 'bought_on', 'shop', 'source', 'created_at'], json: [] },
} as const;

export type TableName = keyof typeof TABLES;
export const TABLE_NAMES = Object.keys(TABLES) as TableName[];
/** Columns stored as 0/1 on the phone but true/false online. */
export const boolCols = (t: TableName): readonly string[] => ('bool' in TABLES[t] ? (TABLES[t] as any).bool : []);

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = open();
  return dbPromise;
}

async function open() {
  const db = await SQLite.openDatabaseAsync('trainer.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  for (const t of TABLE_NAMES) {
    const cols = TABLES[t].cols.map((c) => `${c}`).join(', ');
    await db.execAsync(
      `CREATE TABLE IF NOT EXISTS ${t} (id TEXT PRIMARY KEY NOT NULL, ${cols}, updated_at TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, dirty INTEGER NOT NULL DEFAULT 1);`,
    );
    // A column added in a later version: old installs get it empty (null), so it must be nullable online too.
    const have = (await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((r) => r.name);
    for (const c of TABLES[t].cols) if (!have.includes(c)) await db.execAsync(`ALTER TABLE ${t} ADD COLUMN ${c};`);
  }
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY NOT NULL, v TEXT);
    CREATE INDEX IF NOT EXISTS sets_workout ON sets(workout_id);
    CREATE INDEX IF NOT EXISTS sets_exercise ON sets(exercise_id);
    CREATE INDEX IF NOT EXISTS workouts_started ON workouts(started_at);
    CREATE INDEX IF NOT EXISTS items_routine ON routine_items(routine_id);
    CREATE INDEX IF NOT EXISTS meals_date ON meals(date);
    CREATE INDEX IF NOT EXISTS coach_created ON coach_messages(created_at);
    CREATE INDEX IF NOT EXISTS back_date ON back_checks(date);
  `);
  return db;
}

export function nowIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function todayIso(): string {
  return nowIso().slice(0, 10);
}

export function newId(): string {
  // random 20-hex id, same shape as the imported ones
  let s = '';
  for (let i = 0; i < 20; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}

function decode<T>(t: TableName, row: any): T {
  if (!row) return row;
  const out: any = { ...row };
  for (const c of TABLES[t].json) out[c] = row[c] ? JSON.parse(row[c]) : [];
  return out as T;
}

export async function all<T>(t: TableName, where = 'deleted = 0', params: SQLite.SQLiteBindValue[] = [], order = ''): Promise<T[]> {
  const db = await getDb();
  const rows = await db.getAllAsync(`SELECT * FROM ${t} WHERE ${where} ${order}`, params);
  return rows.map((r) => decode<T>(t, r));
}

export async function one<T>(t: TableName, id: string): Promise<T | null> {
  const db = await getDb();
  const r = await db.getFirstAsync(`SELECT * FROM ${t} WHERE id = ?`, [id]);
  return r ? decode<T>(t, r) : null;
}

export async function query<T = any>(sql: string, params: SQLite.SQLiteBindValue[] = []): Promise<T[]> {
  const db = await getDb();
  return (await db.getAllAsync(sql, params)) as T[];
}

// Sync listens here so every local save is pushed online a moment later (see sync.ts).
let onLocalChange: (() => void) | null = null;
export function setLocalChangeListener(f: (() => void) | null) {
  onLocalChange = f;
}

/** Insert or replace a row. Local edits are marked dirty so sync pushes them. */
export async function upsert(t: TableName, row: Record<string, any>, opts: { dirty?: boolean; touch?: boolean } = {}) {
  const db = await getDb();
  const { dirty = true, touch = true } = opts;
  const cols = TABLES[t].cols as readonly string[];
  const values = cols.map((c) => {
    const v = row[c];
    if ((TABLES[t].json as readonly string[]).includes(c)) return JSON.stringify(v ?? []);
    if (typeof v === 'boolean') return v ? 1 : 0;
    return v ?? null;
  });
  const updated = touch ? nowIso() : row.updated_at ?? nowIso();
  await db.runAsync(
    `INSERT OR REPLACE INTO ${t} (id, ${cols.join(', ')}, updated_at, deleted, dirty) VALUES (?, ${cols.map(() => '?').join(', ')}, ?, ?, ?)`,
    [row.id, ...values, updated, row.deleted ? 1 : 0, dirty ? 1 : 0],
  );
  if (dirty) onLocalChange?.();
}

export async function softDelete(t: TableName, id: string) {
  const db = await getDb();
  await db.runAsync(`UPDATE ${t} SET deleted = 1, dirty = 1, updated_at = ? WHERE id = ?`, [nowIso(), id]);
  onLocalChange?.();
}

export async function kvGet(k: string): Promise<string | null> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ v: string }>('SELECT v FROM kv WHERE k = ?', [k]);
  return r?.v ?? null;
}

export async function kvSet(k: string, v: string) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)', [k, v]);
}

/** First launch: load routines, history and measurements from the bundled seed (web preview only; empty on phones). */
export async function seedIfEmpty(seed: any) {
  const db = await getDb();
  const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM exercises');
  if (r && r.n > 0) return false;
  await db.withTransactionAsync(async () => {
    for (const t of TABLE_NAMES) {
      // dirty: false: the history is already online, so a fresh web preview must never push this old copy
      // over newer rows (it did on 4 Dec; the server now also refuses older copies, migration 0006).
      for (const row of seed[t] ?? []) await upsert(t, row, { dirty: false, touch: false });
    }
  });
  return true;
}
