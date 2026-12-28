#!/usr/bin/env node
// Backup of everything in the online database (and meal photos) into backups/YYYY-MM-DD/.
// Run it yourself in a terminal, about once a month:
//   node scripts/backup.mjs
// It asks for your Forma account email + password (typed hidden, never stored) and reads with
// your own login, so it only sees your rows. backups/ is git-ignored (health data).
import { createClient } from '@supabase/supabase-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// The public Supabase settings come from .env.local (git-ignored), the same file the app uses.
const env = Object.fromEntries(
  readFileSync(join(root, '.env.local'), 'utf8').split('\n').map((l) => l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]),
);
const { EXPO_PUBLIC_SUPABASE_URL: url, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key } = env;
if (!url || !key) { console.error('Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local'); process.exit(1); }
const TABLES = ['exercises', 'routines', 'routine_items', 'blocks', 'workouts', 'sets', 'exercise_notes', 'measurements', 'coach_messages', 'meals', 'back_checks', 'pantry_items'];

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = (s) => { if (s.includes(question)) process.stdout.write(s); };
    rl.question(question, (a) => { rl.close(); if (hidden) process.stdout.write('\n'); resolve(a.trim()); });
  });
}

const sb = createClient(url, key, { auth: { persistSession: false } });
const email = process.env.FORMA_EMAIL || (await ask('Forma account email: '));
const password = await ask('Password (hidden): ', true);
const { data: auth, error: authErr } = await sb.auth.signInWithPassword({ email, password });
if (authErr) { console.error('Sign-in failed:', authErr.message); process.exit(1); }

const day = new Date().toISOString().slice(0, 10);
const dir = join(root, 'backups', day);
mkdirSync(join(dir, 'meal-photos'), { recursive: true });

const out = { exported_at: new Date().toISOString(), source: url };
for (const t of TABLES) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(t).select('*').order('id').range(from, from + 999);
    if (error) { console.error(`${t}: ${error.message}`); process.exit(1); }
    rows.push(...data);
    if (data.length < 1000) break;
  }
  out[t] = rows;
  console.log(`${t}: ${rows.length}`);
}
writeFileSync(join(dir, 'data.json'), JSON.stringify(out, null, 1));

const uid = auth.user.id;
const { data: files, error: listErr } = await sb.storage.from('meal-photos').list(uid, { limit: 10000 });
if (listErr) console.error('Photos:', listErr.message);
let n = 0;
for (const f of files ?? []) {
  const { data, error } = await sb.storage.from('meal-photos').download(`${uid}/${f.name}`);
  if (error) { console.error(f.name, error.message); continue; }
  writeFileSync(join(dir, 'meal-photos', f.name), Buffer.from(await data.arrayBuffer()));
  n++;
}
console.log(`meal photos: ${n}`);
console.log(`Saved in backups/${day}/`);
await sb.auth.signOut();
