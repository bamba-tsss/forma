import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { boolCols, getDb, kvGet, kvSet, setLocalChangeListener, TABLE_NAMES, TABLES, type TableName } from './db';

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const syncConfigured = Boolean(URL && KEY);

export const supabase: SupabaseClient | null = syncConfigured
  ? createClient(URL!, KEY!, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: Platform.OS === 'web' },
    })
  : null;

/** One user, created in the Supabase dashboard. No sign-up from the app. */
export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Banco de dados online ainda não configurado');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/**
 * Signs out THIS device only. The default (scope "global") revokes every session of the account,
 * so signing out of the web preview on the Mac logged the phone out too (4 Dec).
 */
export async function signOut() {
  await supabase?.auth.signOut({ scope: 'local' });
}

export async function currentEmail(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.email ?? null;
}

/**
 * Auto-push: every local save schedules a quiet sync a few seconds later (several quick edits,
 * like ticking sets, become one upload). Offline in the gym? It retries every minute until it works.
 */
const QUIET_MS = 3000;
const RETRY_MS = 60000;
let timer: ReturnType<typeof setTimeout> | null = null;
function scheduleSync(ms = QUIET_MS) {
  if (!supabase) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    syncNow().catch(() => scheduleSync(RETRY_MS));
  }, ms);
}
setLocalChangeListener(() => scheduleSync());

const PAGE = 500;
let running: Promise<string> | null = null;

/** Push local changes, then pull what changed online. Last edit wins. */
export function syncNow(): Promise<string> {
  if (!running) running = doSync().finally(() => (running = null));
  return running;
}

async function doSync(): Promise<string> {
  if (!supabase) return 'Banco de dados online ainda não configurado';
  const { data } = await supabase.auth.getSession();
  if (!data.session) return 'Não conectado';
  const db = await getDb();
  let pushed = 0;
  let pulled = 0;

  for (const t of TABLE_NAMES) {
    const cols = TABLES[t].cols as readonly string[];
    const json = TABLES[t].json as readonly string[];
    // push
    for (;;) {
      const rows = await db.getAllAsync<any>(`SELECT * FROM ${t} WHERE dirty = 1 LIMIT ${PAGE}`);
      if (!rows.length) break;
      const payload = rows.map((r) => {
        const o: any = { id: r.id, updated_at: r.updated_at, deleted: !!r.deleted };
        for (const c of cols) o[c] = json.includes(c) ? JSON.parse(r[c] ?? '[]') : boolCols(t).includes(c) ? !!r[c] : r[c];
        return o;
      });
      const { error } = await supabase.from(t).upsert(payload, { onConflict: 'id' });
      if (error) throw new Error(`${t}: ${error.message}`);
      for (const r of rows) {
        // only clear if not edited again meanwhile
        await db.runAsync(`UPDATE ${t} SET dirty = 0 WHERE id = ? AND updated_at = ?`, [r.id, r.updated_at]);
      }
      pushed += rows.length;
      if (rows.length < PAGE) break;
    }
    // pull
    let cursor = (await kvGet(`pull_${t}`)) ?? '1970-01-01T00:00:00Z';
    for (;;) {
      const { data: rows, error } = await supabase
        .from(t).select('*').gt('synced_at', cursor).order('synced_at').limit(PAGE);
      if (error) throw new Error(`${t}: ${error.message}`);
      if (!rows?.length) break;
      for (const r of rows) await applyRemote(t, r);
      cursor = rows[rows.length - 1].synced_at;
      await kvSet(`pull_${t}`, cursor);
      pulled += rows.length;
      if (rows.length < PAGE) break;
    }
  }
  await kvSet('last_sync_ms', String(Date.now()));
  return `Sincronizado: ${pushed} enviados, ${pulled} recebidos`;
}

async function applyRemote(t: TableName, r: any) {
  const db = await getDb();
  const local = await db.getFirstAsync<any>(`SELECT updated_at, dirty FROM ${t} WHERE id = ?`, [r.id]);
  if (local && local.dirty && local.updated_at > r.updated_at) return; // local edit is newer
  const cols = TABLES[t].cols as readonly string[];
  const json = TABLES[t].json as readonly string[];
  const values = cols.map((c) => (json.includes(c) ? JSON.stringify(r[c] ?? []) : boolCols(t).includes(c) ? (r[c] ? 1 : 0) : r[c] ?? null));
  await db.runAsync(
    `INSERT OR REPLACE INTO ${t} (id, ${cols.join(', ')}, updated_at, deleted, dirty) VALUES (?, ${cols.map(() => '?').join(', ')}, ?, ?, 0)`,
    [r.id, ...values, r.updated_at, r.deleted ? 1 : 0],
  );
}
