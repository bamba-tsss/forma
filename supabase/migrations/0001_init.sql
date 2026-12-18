-- Trainer app: online copy of the phone database. One user; every row belongs to its owner.
-- Rows keep the phone's ids. `synced_at` is set by the server and is what the phone pulls by.

create or replace function public.touch_synced_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.synced_at := now();
  return new;
end $$;

create table public.exercises (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, library_id text, unit text not null default 'kg', step_kg numeric not null default 2.5,
  tags jsonb not null default '[]', cues jsonb not null default '[]',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.routines (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null, position int not null default 0, notes text not null default '',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.routine_items (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  routine_id text not null, exercise_id text not null, position int not null default 0,
  sets int not null default 3, rep_min int, rep_max int, duration_s int, rest_s int not null default 90,
  weight_kg numeric, warmups jsonb not null default '[]', superset int, note text not null default '',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.blocks (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, start_date date not null, weeks int not null default 4, deload_weeks jsonb not null default '[4]',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.workouts (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  routine_id text, title text not null, started_at text not null, ended_at text, notes text not null default '',
  source text not null default 'app',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.sets (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  workout_id text not null, exercise_id text not null, set_index int not null, kind text not null default 'normal',
  weight_kg numeric, reps int, duration_s int, rpe numeric,
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.exercise_notes (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  workout_id text not null, exercise_id text not null, knee numeric, back numeric, note text not null default '',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.measurements (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  date date not null, weight_kg numeric, waist_cm numeric, chest_cm numeric, note text not null default '',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['exercises','routines','routine_items','blocks','workouts','sets','exercise_notes','measurements'] loop
    execute format('alter table public.%I enable row level security', t);
    -- API access only for the signed-in user (project has automatic grants off); never anon
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create trigger touch before insert or update on public.%I for each row execute function public.touch_synced_at()', t);
    execute format('create index %I on public.%I (user_id, synced_at)', t || '_sync', t);
  end loop;
end $$;

revoke execute on function public.touch_synced_at() from public, anon, authenticated;
