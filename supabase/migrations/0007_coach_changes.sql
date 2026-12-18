-- What the coach decides after a workout.
-- kind 'applied': the coach set the next session's weight for one routine item (from_kg → to_kg, text = why).
--                 The app reads it as an override until that exercise is done again; routine_items is NOT
--                 edited. status: open → undone (the user took it back in the routine screen).
-- kind 'flag':    a suggestion the in-app coach may not apply alone (sets, rep range, swapping exercises,
--                 anything after knee/back 4+). For the coach on the computer: read the rows with
--                 status = 'open' at the review, set status = 'done' (and bump updated_at) when handled.
-- Same shape as the other synced tables (phone ids, updated_at, deleted, synced_at).
create table public.coach_changes (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  workout_id text not null, routine_item_id text, exercise_id text not null,
  kind text not null check (kind in ('applied', 'flag')),
  from_kg numeric, to_kg numeric, text text not null default '', status text not null default 'open',
  created_at text not null,
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

alter table public.coach_changes enable row level security;
revoke all on public.coach_changes from anon;
grant select, insert, update, delete on public.coach_changes to authenticated;
create policy "own rows" on public.coach_changes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger a_keep_newer before update on public.coach_changes for each row execute function public.keep_newer_row();
create trigger touch before insert or update on public.coach_changes for each row execute function public.touch_synced_at();
create index coach_changes_sync on public.coach_changes (user_id, synced_at);
