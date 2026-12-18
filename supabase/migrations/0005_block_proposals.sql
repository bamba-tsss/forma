-- Stage 3: the coach proposes the next training block; the user approves it in the app.
-- Same shape as the other synced tables (phone ids, updated_at, deleted, synced_at).
-- `plan` = { routines: [{ routine_id, title, items: [{ exercise_id, name, sets, rep_min, rep_max,
--            duration_s, rest_s, weight_kg, superset, note, warmups, change, why }] }] }
-- status: proposed → approved (waits for start_date) → applied; or dismissed.

create table public.block_proposals (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, start_date date not null, weeks int not null default 4, deload_weeks jsonb not null default '[4]',
  summary text not null default '', plan jsonb not null default '{}', status text not null default 'proposed',
  created_at text not null,
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

alter table public.block_proposals enable row level security;
revoke all on public.block_proposals from anon;
grant select, insert, update, delete on public.block_proposals to authenticated;
create policy "own rows" on public.block_proposals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger touch before insert or update on public.block_proposals for each row execute function public.touch_synced_at();
create index block_proposals_sync on public.block_proposals (user_id, synced_at);
